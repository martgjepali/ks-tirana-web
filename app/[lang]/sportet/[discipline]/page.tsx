import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../../dictionaries";
import { getDiscipline, getPhotos } from "@/lib/data/sports";
import { groupOf, isTeamSport } from "@/lib/sport-groups";
import { MediaImage } from "@/components/MediaImage";
import { PageHero } from "@/components/PageHero";
import { PhotoGallery } from "@/components/PhotoGallery";
import { roleLabel } from "@/components/PersonCard";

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
      <h2 className="section-label mb-6">{t.gallery}</h2>
      {photos.length ? <PhotoGallery photos={photos} labels={dict.sports.lightbox} /> : <p className="text-ink/75">{detail.emptyGallery}</p>}
    </section>
  );

  return (
    <>
      {/* Hero */}
      <PageHero
        crumbs={[{ label: t.eyebrow, href: `/${lang}/sportet` }, { label: groupOf(discipline.slug).name[lang] }]}
        title={discipline.name}
        body={t.subtitle}
        hero={discipline.cover ? { photo: discipline.cover, position: "center 30%" } : null}
      />

      {/* Tabs */}
      <nav className="bg-tint" aria-label={discipline.name}>
        <div className="wrap flex gap-10 py-3.5 font-display text-xl font-extrabold uppercase tracking-wide sm:gap-14">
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
                  <h2 className="section-label">{detail.about}</h2>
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
                <h2 className="section-label">{t.staff}</h2>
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
                <h2 className="section-label">{team ? t.players : t.athletes}</h2>
                {discipline.athletes.length === 0 ? (
                  <p className="mt-4 text-ink/55">{t.emptyRoster}</p>
                ) : asCards ? (
                  <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {discipline.athletes.map((a) => (
                      <li key={a.slug}>
                        <Link href={`${base}/${a.slug}`} className="group block h-full bg-tint p-3 transition hover:bg-blue-500 hover:text-white">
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
                          className="block bg-tint px-4 py-2 text-lg font-bold text-strong transition hover:bg-blue-500 hover:text-white"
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
              <h2 className="section-label">{detail.history}</h2>
              <p className="mt-3 max-w-3xl whitespace-pre-line text-ink/75">{discipline.achievements}</p>
            </section>
          )}
          {gallery}
        </>
      )}
    </>
  );
}
