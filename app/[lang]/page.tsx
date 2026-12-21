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
import { calendarHref, getHomeFixtures, getMediaPhotos, getNews, getShowcasePhotos, type Fixture } from "@/lib/data/site";
import { getActivePopup, getHeroSlides, getHistory, getMagazineIssues, getSiteSettings } from "@/lib/data/club";
import { getHomeGallery, getPageHero } from "@/lib/data/heroes";
import { HistoryCarousel, type HistorySlide } from "@/components/HistoryCarousel";
import { HeroSlideshow, type Slide } from "@/components/HeroSlideshow";
import { PromoPopup } from "@/components/PromoPopup";
import { EntryBadge, MatchTeams, TicketButton } from "@/components/EventCard";
import { whatsappLink } from "@/lib/club";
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
  const [dict, news, fixtures, heroSets, academyPhoto, historyPhotos, history, [issue], disciplines, dbSlides, popup, settings, gallery] = await Promise.all([
    getDictionary(lang),
    getNews(lang, 6),
    getHomeFixtures(lang, 5),
    Promise.all(["volejboll-femra", "basketboll-meshkuj", "atletike"].map((discipline) =>
      getShowcasePhotos(lang, { discipline, orientation: "landscape", limit: 1 }))),
    getPageHero(lang, "home-akademia", "center 30%"),
    // History carousel: one photo from each of several disciplines.
    getMediaPhotos(lang, 1, 7),
    getHistory(lang),
    getMagazineIssues(lang),
    getDisciplines(lang),
    getHeroSlides(lang),
    getActivePopup(lang),
    getSiteSettings(),
    getHomeGallery(lang),
  ]);
  const h = dict.home;
  const t = dict.audit;
  const heroPhotos = heroSets.flat();
  // Slides from admin → Slideshow; until there are any, the standard hero over the showcase photos.
  const slides: Slide[] = dbSlides.length ? dbSlides : (heroPhotos.length ? heroPhotos : [null]).map((photo, i) => ({
    id: `default-${i}`,
    title: h.hero.title[0],
    subtitle: h.hero.subtitle,
    tagline: t.home.slogan,
    body: t.home.multisport,
    photo,
    ctas: [{ label: h.hero.cta, href: `/${lang}/sportet` }, { label: h.hero.ctaCalendar, href: `/${lang}/kalendari` }],
  }));
  const whatsapp = settings.tickets.enabled ? whatsappLink(settings.tickets.whatsapp, dict.calendar.tickets.message) : null;
  const [featured, ...moreNews] = news;
  const label = (item: (typeof news)[number]) => item.discipline ?? dict.news.categories[item.category];
  // Newest activity first in the card; the rest of the season below it. Everything comes from the calendar.
  const [next, ...upcoming] = fixtures.upcoming;
  // Archive photos from admin → Historia e klubit first, then photos from different disciplines.
  // Historic photos (admin → Historia Bardheblu → Fotot historike) first, with their year; then the
  // photos of admin → Karuseli i historisë, or recent photos from different sports until it has any.
  const historySlides: HistorySlide[] = [
    ...history.archive.filter((e) => e.image).map((e): HistorySlide => ({ kind: "archive", image: { src: e.image!, alt: e.title, year: e.year } })),
    ...(gallery.length
      ? gallery.map(({ photo, caption }): HistorySlide => ({ kind: "photo", photo: caption ? { ...photo, alt: caption } : photo }))
      : historyPhotos.map((photo): HistorySlide => ({ kind: "photo", photo }))),
  ];
  const title = (f: Fixture) => f.eventName ?? `${f.home} ${h.next.vs} ${f.away}`;

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "SportsOrganization", name: "Klubi Sportiv Tirana", alternateName: "KS Tirana", url: pageUrl(lang), logo: new URL("/images/ks-tirana-crest.png", siteOrigin).href }} />
      {popup && <PromoPopup popup={popup} labels={dict.events.popup} />}
      {/* HERO: slideshow managed in admin → Slideshow */}
      <HeroSlideshow
        slides={slides}
        labels={{ name: dict.events.slideshow.name, previous: t.home.photoPrevious, next: t.home.photoNext, pause: dict.events.slideshow.pause, play: dict.events.slideshow.play, slide: h.hero.slide }}
      />

      {/* SPONSORS */}
      <SponsorBand body={h.sponsors.supporterBody} label={h.sponsors.partners} />

      {/* LATEST NEWS + NEXT MATCH, side by side */}
      <section className="bg-paper py-12 lg:py-16">
        <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-0">
          <div className="lg:border-r lg:border-line lg:pr-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="section-label">{h.news.title}</h2>
              <Link href={`/${lang}/lajme`} className="link-arrow">
                {h.news.all}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
            {featured ? (
              <>
                <Reveal className="mt-7">
                  <Link href={`/${lang}/lajme/${featured.slug}`} className="group grid grid-cols-1 gap-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:gap-8">
                    {featured.cover ? (
                      <MediaImage photo={featured.cover} alt="" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" priority className="aspect-[4/3]" />
                    ) : (
                      <div className="stripes grid aspect-[4/3] place-items-center bg-navy-900"><Icon name="shield" className="h-14 w-14 text-white/20" /></div>
                    )}
                    <div className="flex min-w-0 flex-col justify-center">
                      <p className="flex flex-wrap items-center gap-x-4 text-sm">
                        <span className="font-display text-lg font-extrabold uppercase tracking-wide text-blue-500 [:root[data-theme=dark]_&]:text-sky-300">{label(featured)}</span>
                        <time dateTime={featured.publishedAt} className="text-ink/55">{featured.shortDate}</time>
                      </p>
                      <h3 className="mt-3 line-clamp-4 text-[clamp(1.9rem,1.5rem+1.1vw,2.6rem)] leading-[0.95] text-strong transition-colors group-hover:text-blue-500">{featured.title}</h3>
                      {featured.excerpt && <p className="mt-4 line-clamp-4 text-base leading-relaxed text-ink/65 lg:text-lg">{featured.excerpt}</p>}
                    </div>
                  </Link>
                </Reveal>
                {moreNews.length > 0 && (
                  <StaggerGroup className="mt-9 grid grid-cols-1 gap-6 border-t border-line pt-8 md:grid-cols-2">
                    {moreNews.slice(0, 2).map((item) => (
                      <StaggerItem key={item.slug}>
                        <NewsCard item={item} href={`/${lang}/lajme/${item.slug}`} label={label(item)} variant="row" />
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                )}
              </>
            ) : (
              <div className="mt-7"><EmptyState icon="mail" text={h.news.empty} /></div>
            )}
          </div>

          <div className="lg:pl-10">
            <div className="flex items-center justify-between gap-4">
              <h2 className="section-label">{next?.eventName ? dict.calendar.upcoming : h.next.title}</h2>
              <Link href={`/${lang}/kalendari`} className="link-arrow">
                {h.next.calendar}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
            <Reveal className="mt-7">
              <div className="stripes border-t-[6px] border-blue-500 bg-navy-900 p-6 text-white lg:p-7">
                {next ? (
                  <>
                    <p className="font-display text-lg font-extrabold uppercase tracking-wide text-white/90">
                      {next.discipline.name}
                      {next.competition && <> · {next.competition}</>}
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold uppercase tracking-wide text-white/90">
                      <time dateTime={next.startsAt}>{next.weekday}, {next.day} · {next.time}</time>
                    </p>
                    <div className="mt-6">
                      {next.eventName ? <p className="display text-4xl">{next.eventName}</p> : <MatchTeams fixture={next} vs={h.next.vs} size="lg" />}
                    </div>
                    {next.venue && (
                      <p className="mt-6 flex items-center gap-2 font-display text-base font-extrabold uppercase tracking-wide text-white/90">
                        <Icon name="pin" className="h-5 w-5 shrink-0" />
                        {next.venue}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <EntryBadge fixture={next} t={dict.events.tickets} tone="light" />
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <TicketButton fixture={next} lang={lang} t={dict.events.tickets} variant="white" whatsapp={whatsapp} />
                      <Link href={calendarHref(lang, next)} className="inline-flex items-center gap-1.5 font-display text-lg font-extrabold uppercase tracking-wide text-white hover:underline">
                        {h.next.calendar}
                        <Icon name="arrowRight" className="h-4 w-4" />
                      </Link>
                    </div>
                  </>
                ) : (
                  <p className="py-6 text-center text-base leading-relaxed text-white/80">{h.next.empty}</p>
                )}
                {upcoming.length > 0 && (
                  <div className="mt-6 border-t border-white/20 pt-5">
                    <p className="font-display text-lg font-extrabold uppercase tracking-wide">{h.next.upcoming}</p>
                    <ul className="mt-2">
                      {upcoming.slice(0, 4).map((f) => (
                        <li key={f.id}>
                          <Link href={calendarHref(lang, f)} className="flex items-baseline justify-between gap-3 py-2 text-[0.95rem] text-white/85 hover:text-white">
                            <span className="min-w-0 truncate">{title(f)}</span>
                            <time dateTime={f.startsAt} className="shrink-0 font-display text-lg font-extrabold">{f.dayMonth}</time>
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
                    <Icon name={g.icon} className="relative h-8 w-8" />
                    <span className="relative font-display text-xl font-extrabold uppercase tracking-wide">{g.name[lang]}</span>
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
          {academyPhoto.photo && (
            <div className="absolute inset-y-0 left-0 w-full sm:w-1/2">
              <MediaImage photo={academyPhoto.photo} alt="" sizes="(min-width: 1024px) 32vw, 100vw" fill position={academyPhoto.position} />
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
