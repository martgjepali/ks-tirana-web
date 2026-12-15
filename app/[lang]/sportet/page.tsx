import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getDisciplines } from "@/lib/data/sports";
import { getHeroPhoto } from "@/lib/data/site";
import { getSiteSettings } from "@/lib/data/club";
import { sportIcon } from "@/lib/sport-icons";
import { MediaImage } from "@/components/MediaImage";
import { Icon } from "@/components/Icons";
import { Reveal } from "@/components/motion/Reveal";
import { SPORT_GROUPS } from "@/lib/sport-groups";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/sportet">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return pageMetadata(lang, "/sportet", `${dict.sports.hero.title} · KS Tirana`, dict.sports.hero.subtitle);
}

/** Tile names as in the design: "Volejboll femra" → "Volejboll për femra". */
const tileName = (name: string) => name.replace(/^(Volejboll|Basketboll) (femra|meshkuj)$/i, "$1 për $2");

/** "DISIPLINAT" — client's final design, page 02 (tiles with a hover effect). */
export default async function SportsPage({ params, searchParams }: PageProps<"/[lang]/sportet">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, disciplines, hero, settings] = await Promise.all([getDictionary(lang), getDisciplines(lang), getHeroPhoto(lang, "atletike", 1), getSiteSettings()]);
  // The header image can be replaced in admin → Cilësimet (e.g. the club's multisport image).
  const customHero = settings.disciplinesHeroUrl;

  const requested = (await searchParams).sport;
  const group = SPORT_GROUPS.find((item) => item.key === requested);
  const visible = group ? disciplines.filter((d) => group.slugs.includes(d.slug)) : disciplines;
  return (
    <>
      {customHero ? (
        // The club's panoramic multisport image (admin → Cilësimet): shown whole, at its own proportions, never cropped.
        <section className="stripes bg-navy-900 text-white">
          <Reveal className="wrap py-10 lg:py-14">
            <h1 className="display text-5xl [overflow-wrap:anywhere] sm:text-7xl lg:text-[6rem]">{dict.sports.hero.title}</h1>
          </Reveal>
          {/* eslint-disable-next-line @next/next/no-img-element -- uploaded in admin at full quality; natural size keeps the composition */}
          <img src={customHero} alt="" fetchPriority="high" className="block h-auto max-h-[70vh] w-full object-contain" />
        </section>
      ) : (
      <section className="stripes bg-navy-900 text-white">
        <div className="grid grid-cols-1 items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <Reveal className="px-6 py-12 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+6rem))]">
            <h1 className="display text-5xl [overflow-wrap:anywhere] sm:text-7xl lg:text-[6rem]">{dict.sports.hero.title}</h1>
          </Reveal>
          {hero && (
            <div className="px-4 pb-4 lg:py-3 lg:pl-0 lg:pr-[max(1rem,calc((100vw-1360px)/2+1rem))]">
              <MediaImage photo={hero} alt="" sizes="(min-width: 1024px) 50vw, 100vw" priority className="aspect-[16/7] lg:aspect-[16/5]" position="center 20%" />
            </div>
          )}
        </div>
      </section>
      )}

      <section className="bg-paper py-8 lg:py-10">
        <div className="wrap">
          {group && <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-strong">{group.name[lang]}</h2>
            <Link href={`/${lang}/sportet`} className="link-arrow">{dict.sports.detail.allSports}</Link>
          </div>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {visible.map((d) => (
              <li key={d.slug} className="min-w-0">
                <Link href={`/${lang}/sportet/${d.slug}`} className="group block h-full overflow-hidden bg-navy-900 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
                    {d.cover && <>
                      <MediaImage photo={d.cover} alt="" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" fill position="center 30%" className="motion-safe:[&_img]:transition-transform motion-safe:[&_img]:duration-350 motion-safe:group-hover:[&_img]:scale-[1.035]" />
                      <div className="pointer-events-none absolute inset-0 bg-navy-900/65 motion-safe:transition-opacity motion-safe:duration-350 group-hover:opacity-25" />
                    </>}
                    <div className={`pointer-events-none absolute inset-0 grid place-items-center text-white ${d.cover ? "motion-safe:transition-opacity motion-safe:duration-350 group-hover:opacity-25" : ""}`}>
                      <Icon name={sportIcon(d.slug)} className="h-9 w-9 sm:h-11 sm:w-11" />
                    </div>
                  </div>
                  <span className="flex min-h-14 items-center justify-between gap-2 p-3 text-sm leading-snug font-extrabold sm:px-4 sm:text-base">
                    {lang === "sq" ? tileName(d.name) : d.name}<Icon name="arrowRight" className="h-4 w-4 shrink-0" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
