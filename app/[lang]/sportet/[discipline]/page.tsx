import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../../dictionaries";
import { getDiscipline, getPhotos } from "@/lib/data/sports";
import { groupOf, isTeamSport } from "@/lib/sport-groups";
import { MediaImage } from "@/components/MediaImage";
import { PhotoGallery } from "@/components/PhotoGallery";
import { roleLabel } from "@/components/PersonCard";
import { Reveal } from "@/components/motion/Reveal";

import { pageMetadata } from "@/lib/seo";

const GALLERY_LIMIT = 10;

export async function generateMetadata({ params }: PageProps<"/[lang]/sportet/[discipline]">): Promise<Metadata> {
  const { lang, discipline: slug } = await params;
  if (!hasLocale(lang)) return {};
  const discipline = await getDiscipline(slug, lang);
  if (!discipline) return {};
  const description = discipline.description?.slice(0, 160) ?? (await getDictionary(lang)).team.subtitle;
  return pageMetadata(lang, `/sportet/${slug}`, `${discipline.name} · KS Tirana`, description, { image: discipline.cover?.large });
}

/**
 * "Faqja e ekipit" — client's final design, pages 03 and 05–23: hero, Ekipi / Galeria
 * tabs, technical staff, players (a name grid for teams and larger squads, photo
 * cards for small ones) and the three gallery groups.
 */
export default async function TeamPage({ params, searchParams }: PageProps<"/[lang]/sportet/[discipline]">) {
  const { lang, discipline: slug } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, discipline] = await Promise.all([getDictionary(lang), getDiscipline(slug, lang)]);
  if (!discipline) notFound();
  const sp = await searchParams;
  const galleryTab = sp.tab === "galeria";
  const t = dict.team;
  const detail = dict.sports.detail;
  const facts = [
    { label: detail.ageGroups, value: discipline.ageGroups },
    { label: detail.schedule, value: discipline.schedule },
    { label: detail.venue, value: discipline.venue },
  ].filter(({ value }) => value);
  const base = `/${lang}/sportet/${discipline.slug}`;
  const cardLabels = {
    headCoach: dict.sports.headCoach,
    assistantCoach: dict.sports.assistantCoach,
    athlete: dict.sports.athlete,
    captain: dict.sports.captain,
  };

  const photos = await getPhotos({ disciplineId: discipline.id }, lang, GALLERY_LIMIT);
  const team = isTeamSport(discipline.slug);
  const asCards = !team && discipline.athletes.length <= 5;
  const gallery = (
    <section id="galeria" className="wrap scroll-mt-28 py-8">
      <h2 className="mb-4 text-3xl font-extrabold text-strong">{t.gallery}</h2>
      {photos.length ? <PhotoGallery photos={photos} labels={dict.sports.lightbox} /> : <p className="text-ink/75">{detail.emptyGallery}</p>}
    </section>
  );

  return (
    <>
      {/* Hero */}
      <section className="stripes bg-navy-900 text-white">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Reveal className="px-6 flex flex-col justify-center py-10 lg:py-14 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
            <p className="text-sm font-bold uppercase tracking-wide text-sky-300">
              <Link href={`/${lang}/sportet`} className="hover:text-white">
                {t.eyebrow}
              </Link>{" "}
              / {groupOf(discipline.slug).name[lang]}
            </p>
            <h1 className="display mt-5 text-4xl normal-case [overflow-wrap:anywhere] sm:text-5xl lg:text-[4.25rem]">{discipline.name}</h1>
            <p className="mt-5 text-lg text-white/90">{t.subtitle}</p>
          </Reveal>
          {discipline.cover && <div className="px-4 pb-4 lg:py-3 lg:pl-0 lg:pr-[max(1rem,calc((100vw-1360px)/2+1rem))]">
            <MediaImage photo={discipline.cover} alt="" sizes="(min-width: 1024px) 45vw, 100vw" priority className="aspect-[16/8] h-full" position="center 30%" />
          </div>}
        </div>
      </section>

      {/* Tabs */}
      <nav className="bg-[#eef3fa] [:root[data-theme=dark]_&]:bg-surface" aria-label={discipline.name}>
        <div className="wrap flex gap-14 py-3.5 text-lg font-bold">
          <Link href={base} aria-current={galleryTab ? undefined : "page"} className={galleryTab ? "text-strong hover:text-blue-500" : "text-blue-500"}>
            {t.tabs.team}
          </Link>
          <Link
            href={`${base}?tab=galeria`}
            aria-current={galleryTab ? "page" : undefined}
            className={galleryTab ? "text-blue-500" : "text-strong hover:text-blue-500"}
          >
            {t.tabs.gallery}
          </Link>
        </div>
      </nav>

      {galleryTab ? gallery : (
        <>
          {(discipline.description || facts.length > 0) && (
            <section className="bg-paper pt-8 lg:pt-10">
              <div className="wrap">
                <div className="border-b border-line pb-6">
                  <h2 className="text-2xl font-extrabold text-strong">{detail.about}</h2>
                  {discipline.description && <p className="mt-3 max-w-3xl whitespace-pre-line text-ink/75">{discipline.description}</p>}
                  {facts.length > 0 && (
                    <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {facts.map(({ label, value }) => (
                        <div key={label}>
                          <dt className="text-sm font-bold text-strong">{label}</dt>
                          <dd className="mt-1 whitespace-pre-line text-sm text-ink/75">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </div>
            </section>
          )}
          {/* Staff + roster */}
          <section className="bg-paper pb-6 pt-10 lg:pt-12">
            <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.7fr)]">
              <div>
                <h2 className="text-3xl font-extrabold text-strong">{t.staff}</h2>
                {discipline.coaches.length > 0 ? (
                  <ul className="mt-4 space-y-5">
                    {discipline.coaches.map((c) => (
                      <li key={c.slug}>
                        <Link href={`${base}/${c.slug}`} className="text-xl font-bold text-strong hover:text-blue-500">
                          {c.fullName}
                        </Link>
                        <p className="text-ink/60">{roleLabel(c, cardLabels)}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-ink/55">{t.emptyStaff}</p>
                )}
              </div>

              <div>
                <h2 className="text-3xl font-extrabold text-strong">{team ? t.players : t.athletes}</h2>
                {discipline.athletes.length === 0 ? (
                  <p className="mt-4 text-ink/55">{t.emptyRoster}</p>
                ) : asCards ? (
                  <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {discipline.athletes.map((a) => (
                      <li key={a.slug}>
                        <Link href={`${base}/${a.slug}`} className="group block h-full bg-[#eef3fa] p-3 transition hover:bg-blue-500 hover:text-white [:root[data-theme=dark]_&]:bg-surface">
                          {a.portrait ? (
                            <MediaImage photo={a.portrait} alt="" sizes="(min-width: 1024px) 14vw, 45vw" className="aspect-[4/3]" position="center 20%" />
                          ) : null}
                          <p className="mt-3 font-bold text-strong group-hover:text-white">{a.fullName}</p>
                          <p className="mt-1 text-xs font-semibold text-blue-500 group-hover:text-white">{t.viewProfile} ↗</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {discipline.athletes.map((a) => (
                      <li key={a.slug}>
                        <Link
                          href={`${base}/${a.slug}`}
                          className="block bg-[#eef3fa] px-4 py-2 text-lg font-bold text-strong transition hover:bg-blue-500 hover:text-white [:root[data-theme=dark]_&]:bg-surface"
                        >
                          {a.fullName}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {discipline.achievements && (
            <section className="wrap pb-4 pt-6">
              <h2 className="text-2xl font-extrabold text-strong">{detail.history}</h2>
              <p className="mt-3 max-w-3xl whitespace-pre-line text-ink/75">{discipline.achievements}</p>
            </section>
          )}
          {gallery}
        </>
      )}
    </>
  );
}
