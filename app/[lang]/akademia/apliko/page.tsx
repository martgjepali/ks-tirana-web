import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../../dictionaries";
import { getPrograms } from "@/lib/data/site";
import { AcademyForm } from "@/components/AcademyForm";
import { PageHero } from "@/components/PageHero";
import { getPageHero } from "@/lib/data/heroes";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/akademia/apliko">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/akademia/apliko", `${dict.academy.apply.title} · KS Tirana`, dict.audit.academy.privacy);
}

/** "Formulari i regjistrimit" — client's final design, page 25. */
export default async function ApplyPage({ params, searchParams }: PageProps<"/[lang]/akademia/apliko">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, programs, hero] = await Promise.all([getDictionary(lang), getPrograms(lang), getPageHero(lang, "akademia-apliko")]);
  const requested = (await searchParams).programi;
  const selected = programs.find((p) => p.slug === requested);
  const defaultProgram = selected?.slug;
  const f = dict.academy.apply;
  const ageRange = selected?.ageMin && selected.ageMax
    ? selected.ageMin === selected.ageMax ? String(selected.ageMin) : `${selected.ageMin}–${selected.ageMax}`
    : selected?.ageMin ? f.ageFrom.replace("{n}", String(selected.ageMin))
    : selected?.ageMax ? f.ageUntil.replace("{n}", String(selected.ageMax)) : null;
  const programDetails = [
    { label: f.ageRange, text: ageRange },
    { label: f.schedule, text: selected?.schedule },
    { label: dict.sports.detail.venue, text: selected?.venue },
    { label: f.coach, text: selected?.coach },
    { label: f.fee, text: selected?.fee },
  ].filter(({ text }) => text);

  return (
    <>
      <PageHero crumbs={[{ label: dict.nav.academy, href: `/${lang}/akademia` }, { label: f.title }]} title={f.title} hero={hero} />

      <section className="bg-paper py-6 lg:py-8">
        <div className="wrap grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
          <div className="border border-line bg-tint p-6 lg:p-8">
            <AcademyForm dict={dict} lang={lang} programs={programs.map(({ slug, name }) => ({ slug, name }))} defaultProgram={defaultProgram} />
          </div>
          <aside className="space-y-5">
            {selected && (selected.description || programDetails.length > 0) && (
              <section className="border border-line bg-tint p-6">
                <h2 className="text-xl font-extrabold text-strong">{selected.name}</h2>
                {selected.description && <p className="mt-2 whitespace-pre-line text-sm">{selected.description}</p>}
                {programDetails.length > 0 && (
                  <dl className="mt-4 space-y-2 text-sm">
                    {programDetails.map(({ label, text }) => (
                      <div key={label}>
                        <dt className="font-semibold text-strong">{label}</dt>
                        <dd className="whitespace-pre-line">{text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            )}
            {programs.length > 0 && <div className="border border-line bg-tint p-6">
              <h2 className="display text-2xl text-strong">{f.programs}</h2>
              <ul className="mt-4 space-y-2.5">
                {programs.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/${lang}/akademia/apliko?programi=${p.slug}`}
                      aria-current={p.slug === defaultProgram ? "true" : undefined}
                      className="block bg-card px-4 py-2.5 font-bold text-strong transition hover:bg-blue-500 hover:text-white aria-[current=true]:bg-blue-500 aria-[current=true]:text-white"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>}
            <div className="bg-navy-900 p-6 text-white">
              <h2 className="display text-2xl">{f.after}</h2>
              <p className="mt-3 text-white/90">{f.afterBody}</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
