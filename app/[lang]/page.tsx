import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "./dictionaries";
import { Icon } from "@/components/Icons";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { MediaImage } from "@/components/MediaImage";
import { NewsCard } from "@/components/NewsCard";
import { EmptyState } from "@/components/EmptyState";
import { SponsorBand } from "@/components/SponsorBand";
import { Jersey } from "@/components/Jersey";
import { calendarHref, CLUB, getHeroPhoto, getHomeFixtures, getMediaPhotos, getNews, getShowcasePhotos, type Fixture } from "@/lib/data/site";
import { getHistory, getMagazineIssues } from "@/lib/data/club";
import { HistoryCarousel, type HistorySlide } from "@/components/HistoryCarousel";
import { HeroGallery } from "@/components/HeroGallery";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, pageUrl, siteOrigin } from "@/lib/seo";
import { SPORT_GROUPS } from "@/lib/sport-groups";
import { getDisciplines } from "@/lib/data/sports";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return pageMetadata(lang, "", meta.title, meta.description);
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, news, fixtures, heroSets, academyPhoto, historyPhotos, history, [issue], disciplines] = await Promise.all([
    getDictionary(lang),
    getNews(lang, 6),
    getHomeFixtures(lang, 4),
    Promise.all(["volejboll-femra", "basketboll-meshkuj", "atletike"].map((discipline) =>
      getShowcasePhotos(lang, { discipline, orientation: "landscape", limit: 1 }))),
    getHeroPhoto(lang, "basketboll-meshkuj", 1),
    // History carousel: one photo from each of several disciplines.
    getMediaPhotos(lang, 1, 7),
    getHistory(lang),
    getMagazineIssues(lang),
    getDisciplines(lang),
  ]);
  const h = dict.home;
  const t = dict.audit;
  const heroPhotos = heroSets.flat();
  const label = (item: (typeof news)[number]) => item.discipline ?? dict.news.categories[item.category];
  // Newest activity first in the card; the rest of the season below it. Everything comes from the calendar.
  const [next, ...upcoming] = fixtures.upcoming;
  const results = fixtures.results.slice(0, 3);
  // Archive photos from admin → Historia e klubit first, then photos from different disciplines.
  const historySlides: HistorySlide[] = [
    ...history.archive.filter((e) => e.image).map((e): HistorySlide => ({ kind: "archive", image: { src: e.image!, alt: e.title } })),
    ...historyPhotos.map((photo): HistorySlide => ({ kind: "photo", photo })),
  ];
  const title = (f: Fixture) => f.eventName ?? `${f.home} ${f.score ?? h.next.vs} ${f.away}`;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "SportsOrganization", name: "Klubi Sportiv Tirana", alternateName: "KS Tirana", url: pageUrl(lang), logo: new URL("/images/ks-tirana-crest.png", siteOrigin).href }} />
      {/* HERO */}
      <section className={`grid grid-cols-1 bg-navy-900 text-white ${heroPhotos.length ? "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" : ""}`}>
        <div className="px-6 relative flex items-center gap-8 py-9 lg:mr-0 lg:max-w-none lg:py-14 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
          <Reveal className="min-w-0 flex-1">
            <h1 className="display text-4xl sm:text-6xl lg:text-[4.25rem]">{h.hero.title[0]}</h1>
            <p className="mt-3 text-xl font-bold lg:text-2xl">{h.hero.subtitle}</p>
            <p className="mt-6 max-w-lg font-bold text-sky-300">{t.home.slogan}</p>
            <p className="mt-2 max-w-lg text-base text-white/90 lg:text-lg">{t.home.multisport}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/${lang}/sportet`} className="btn btn-primary min-w-48 !justify-start !text-base !normal-case !tracking-normal">
                {h.hero.cta}
              </Link>
              <Link href={`/${lang}/kalendari`} className="btn btn-primary min-w-48 !justify-start !text-base !normal-case !tracking-normal">
                {h.hero.ctaCalendar}
              </Link>
            </div>
          </Reveal>
          <Image
            src="/images/ks-tirana-crest.png"
            alt=""
            width={180}
            height={221}
            priority
            className="hidden h-auto w-36 shrink-0 drop-shadow-[0_16px_32px_rgba(0,0,0,0.45)] md:block lg:w-44 xl:w-48"
          />
        </div>
        <HeroGallery photos={heroPhotos} labels={{ name: t.home.photos, previous: t.home.photoPrevious, next: t.home.photoNext }} />
      </section>

      {/* SPONSORS */}
      <SponsorBand body={h.sponsors.supporterBody} label={h.sponsors.partners} />

      {/* 01–03 LATEST NEWS + NEXT MATCH */}
      <section className="bg-paper py-10 lg:py-12">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,2.15fr)_minmax(0,1fr)] lg:gap-0">
          <div className="lg:border-r lg:border-line lg:pr-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="section-label">{h.news.title}</h2>
              <Link href={`/${lang}/lajme`} className="link-arrow">
                {h.news.all}
                <Icon name="arrowRight" className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-5">
              {news.length > 0 ? (
                <StaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {news.slice(0, 3).map((item) => (
                    <StaggerItem key={item.slug}>
                      <NewsCard item={item} href={`/${lang}/lajme/${item.slug}`} label={label(item)} variant="row" />
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              ) : (
                <EmptyState icon="mail" text={h.news.empty} />
              )}
            </div>
          </div>

          <div className="lg:pl-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="section-label">{next?.eventName ? dict.calendar.upcoming : h.next.title}</h2>
              <Link href={`/${lang}/kalendari`} className="link-arrow">
                {h.next.calendar}
                <Icon name="arrowRight" className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Reveal className="mt-5">
              <div className="rounded-md bg-navy-900 p-5 text-white">
                {next ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[0.6875rem] font-bold uppercase tracking-wider text-white/85">
                      <span>
                        {next.discipline.name}
                        {next.competition && <> • {next.competition}</>}
                      </span>
                      <time dateTime={next.startsAt}>
                        {next.weekday}, {next.day} • {next.time}
                      </time>
                    </div>
                    {next.eventName ? <p className="mt-4 text-lg font-extrabold">{next.eventName}</p> : (
                    <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      {[next.home, next.away].map((team, i) => (
                        <div key={i} className={`flex items-center gap-3 ${i === 0 ? "justify-end text-right" : "order-3"}`}>
                          {i === 1 && <Jersey club={team === CLUB} />}
                          <span className="font-display text-sm font-extrabold uppercase leading-tight xl:text-base">{team}</span>
                          {i === 0 && <Jersey club={team === CLUB} />}
                        </div>
                      ))}
                      <span className="order-2 text-lg font-bold text-white/50">{h.next.vs}</span>
                    </div>
                    )}
                    <Link href={calendarHref(lang, next)} className="mt-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-wider text-sky-300 hover:text-white">
                      {h.next.calendar}
                      <Icon name="arrowRight" className="h-3.5 w-3.5" />
                    </Link>
                    {next.venue && (
                      <p className="mt-5 flex items-center justify-center gap-2 text-[0.6875rem] font-bold uppercase tracking-wider text-white/85">
                        <Icon name="pin" className="h-4 w-4 shrink-0" />
                        {next.venue}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="py-6 text-center text-sm leading-relaxed text-white/70">{h.next.empty}</p>
                )}
                {upcoming.length > 0 && (
                  <div className="mt-5 border-t border-white/15 pt-4">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-white/85">{h.next.upcoming}</p>
                    <ul className="mt-2 space-y-1">
                      {upcoming.slice(0, 3).map((f) => (
                        <li key={f.id}>
                          <Link href={calendarHref(lang, f)} className="flex items-baseline justify-between gap-3 py-1 text-xs text-white/75 hover:text-white">
                            <span className="min-w-0 truncate">{title(f)}</span>
                            <time dateTime={f.startsAt} className="shrink-0 font-bold">{f.dayMonth}</time>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {results.length > 0 && (
                  <div className="mt-4 border-t border-white/15 pt-4">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-white/85">{h.next.results}</p>
                    <ul className="mt-2 space-y-1">
                      {results.map((f) => (
                        <li key={f.id}>
                          <Link href={calendarHref(lang, f)} className="flex items-baseline justify-between gap-3 py-1 text-xs text-white/75 hover:text-white">
                            <span className="min-w-0 truncate">
                              {f.eventName ? [f.eventName, f.notes].filter(Boolean).join(" · ") : <>{f.home} <strong className="text-white">{f.score}</strong> {f.away}</>}
                            </span>
                            <span className="shrink-0">{f.discipline.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 04 SPORTS */}
      <section className="bg-paper pb-12">
        <div className="wrap">
          <div className="flex items-center justify-between gap-4">
            <h2 className="section-label">{h.sports.title}</h2>
            <Link href={`/${lang}/sportet`} className="link-arrow">
              {h.sports.all}
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <StaggerGroup className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {SPORT_GROUPS.map((g) => {
              // Same look as the Disciplines page: the sport's photo under a navy veil, lifting on hover.
              const cover = disciplines.find((d) => g.slugs.includes(d.slug) && d.cover)?.cover;
              return (
                <StaggerItem key={g.key}>
                  <Link
                    href={g.slugs.length === 1 ? `/${lang}/sportet/${g.slugs[0]}` : `/${lang}/sportet?sport=${g.key}`}
                    className="group relative flex aspect-[4/3] h-full flex-col items-center justify-center gap-2 overflow-hidden rounded-sm bg-navy-900 px-3 py-4 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 lg:aspect-[4/5]"
                  >
                    {cover && (
                      <>
                        <MediaImage photo={cover} alt="" sizes="(min-width: 1024px) 12vw, (min-width: 640px) 25vw, 50vw" fill position="center 30%" className="motion-safe:[&_img]:transition-transform motion-safe:[&_img]:duration-350 motion-safe:group-hover:[&_img]:scale-[1.05]" />
                        <div className="pointer-events-none absolute inset-0 bg-navy-900/70 motion-safe:transition-colors motion-safe:duration-350 group-hover:bg-navy-900/40" />
                      </>
                    )}
                    <Icon name={g.icon} className="relative h-7 w-7" />
                    <span className="relative text-sm font-bold">{g.name[lang]}</span>
                    <Icon
                      name="arrowRight"
                      className="absolute bottom-3 right-3 h-4 w-4 opacity-0 transition group-hover:opacity-100"
                    />
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* Academy and magazine */}
      <section className="grid grid-cols-1 gap-4 bg-paper lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Link href={`/${lang}/akademia/apliko`} className="group relative flex min-h-[260px] overflow-hidden bg-navy-900 text-white">
          {academyPhoto && (
            <div className="absolute inset-y-0 left-0 w-full sm:w-1/2">
              <MediaImage photo={academyPhoto} alt="" sizes="(min-width: 1024px) 32vw, 100vw" fill position="center 30%" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-navy-900/40 to-navy-900" />
            </div>
          )}
          <div className="relative ml-auto flex w-full flex-col justify-center bg-navy-900/80 p-8 sm:w-[55%] sm:bg-transparent lg:p-10">
            <p className="eyebrow text-white/80">{h.academy.eyebrow}</p>
            <h2 className="display mt-3 text-3xl lg:text-[2.6rem]">
              {h.academy.title.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="mt-3 text-white/85">{h.academy.body}</p>
            <span className="btn btn-primary mt-6 w-fit">
              {t.home.academy}
              <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </div>
        </Link>

        <Link href={`/${lang}/revista`} className="group flex min-h-[260px] items-center justify-between gap-5 bg-surface p-8 lg:p-10">
          <div>
            <h2 className="display text-3xl text-strong lg:text-[2.6rem]">{dict.magazine.title}</h2>
            <p className="mt-3 text-ink/75">{issue ? t.magazine.intro : t.magazine.teaser}</p>
            <span className="link-arrow mt-5">{dict.nav.magazine}<Icon name="arrowRight" className="h-4 w-4" /></span>
          </div>
          {issue && <Image src={issue.cover} unoptimized alt="" width={140} height={185} className="max-h-36 w-auto max-w-[35%] object-contain" />}
        </Link>
      </section>

      {/* 06 HISTORY */}
      <section className="bg-paper py-14 lg:py-16">
        <div className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="eyebrow text-blue-500">{h.history.eyebrow}</p>
            <h2 className="display mt-3 text-4xl text-strong lg:text-5xl">“{h.history.title}.”</h2>
            <span className="rule mt-5" />
            <p className="mt-5 max-w-md text-ink/70">{h.history.body}</p>
            <Link href={`/${lang}/klubi`} className="link-arrow mt-6">
              {h.history.cta}
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
          {historySlides.length > 0 && (
            <Reveal>
              <HistoryCarousel slides={historySlides} label={h.history.eyebrow} />
            </Reveal>
          )}
        </div>
      </section>

    </>
  );
}
