import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getDisciplines } from "@/lib/data/sports";
import { getCalendar, getHeroPhoto } from "@/lib/data/site";
import { getSiteSettings } from "@/lib/data/club";
import { whatsappLink } from "@/lib/club";
import { Icon } from "@/components/Icons";
import { MediaImage } from "@/components/MediaImage";
import { JsonLd } from "@/components/JsonLd";
import { EventCard, sportIcon } from "@/components/EventCard";
import { FilterSelect } from "@/components/FilterSelect";
import { pageMetadata, pageUrl } from "@/lib/seo";
import { SPORT_GROUPS } from "@/lib/sport-groups";

export async function generateMetadata({ params }: PageProps<"/[lang]/kalendari">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = (await getDictionary(lang)).calendar;
  return pageMetadata(lang, "/kalendari", `${c.hero.title[0]} · KS Tirana`, c.hero.subtitle);
}

/**
 * Calendar: only what happens at KS Tirana's venues or what the club hosts.
 * Event cards (discipline, competition, teams and logos, date, venue, entry,
 * ticket booking), filtered by sport and by month; the latest results below.
 */
export default async function CalendarPage({ params, searchParams }: PageProps<"/[lang]/kalendari">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const monthParam = one(sp.muaji);
  const month = monthParam && /^(19\d{2}|2\d{3})-(0[1-9]|1[0-2])$/.test(monthParam)
    ? { key: monthParam, year: Number(monthParam.slice(0, 4)), month: Number(monthParam.slice(5)) }
    : null;
  const [dict, disciplines, hero, settings] = await Promise.all([
    getDictionary(lang), getDisciplines(lang), getHeroPhoto(lang, "basketboll-meshkuj", 2), getSiteSettings(),
  ]);
  // A single discipline (links from a discipline page) or a sport group tab.
  const selected = disciplines.find((d) => d.slug === one(sp.disiplina));
  const group = selected ? undefined : SPORT_GROUPS.find((g) => g.key === one(sp.sporti));
  const slugs = selected ? [selected.slug] : group ? group.slugs : null;
  const { upcoming, results, months } = await getCalendar(lang, slugs, month);
  const c = dict.calendar;
  const e = dict.events;
  const whatsapp = settings.tickets.enabled ? whatsappLink(settings.tickets.whatsapp, c.tickets.message) : null;

  const href = (opts: { sport?: string | null; month?: string | null }) => {
    const q = new URLSearchParams();
    const sport = opts.sport === undefined ? group?.key : opts.sport;
    const m = opts.month === undefined ? month?.key : opts.month;
    if (sport) q.set("sporti", sport);
    if (m) q.set("muaji", m);
    const query = q.toString();
    return `/${lang}/kalendari${query ? `?${query}` : ""}#kalendari`;
  };
  const monthName = (key: string) =>
    new Intl.DateTimeFormat(lang === "sq" ? "sq-AL" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5)) - 1, 1)));
  const monthOptions = [...new Set([...months, ...(month ? [month.key] : [])])].sort();

  const structured = upcoming.filter((f) => f.status === "scheduled" && f.venue).map((f) => ({
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: f.eventName ?? `${f.home} ${c.vs} ${f.away}`,
    startDate: f.startsAt,
    sport: f.discipline.name,
    location: { "@type": "Place", name: f.venue },
    isAccessibleForFree: f.entry === "free" ? true : undefined,
    url: `${pageUrl(lang, "/kalendari")}#aktiviteti-${f.id}`,
  }));

  return (
    <>
      {structured.length > 0 && <JsonLd data={structured} />}
      <section className="stripes grid bg-navy-900 text-white lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-12 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
          <h1 className="display text-5xl [overflow-wrap:anywhere] sm:text-7xl">{c.hero.title[0]}</h1>
          <p className="mt-4 max-w-lg text-lg text-white/90">{e.calendar.intro}</p>
        </div>
        {hero && <MediaImage photo={hero} alt="" sizes="(min-width: 1024px) 50vw, 100vw" priority className="min-h-48 lg:min-h-72" position="center 30%" />}
      </section>

      <section id="kalendari" className="wrap scroll-mt-24 py-8 lg:py-12">
        {/* Filters: sport and month. */}
        <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
          <nav aria-label={e.calendar.discipline}>
            <p className="mb-2 text-sm font-bold text-strong">{e.calendar.discipline}</p>
            <ul className="flex flex-wrap gap-2">
              <li><Link href={href({ sport: null })} className="chip" aria-current={!group && !selected ? "true" : undefined}>{dict.audit.calendar.allSports}</Link></li>
              {SPORT_GROUPS.map((g) => (
                <li key={g.key}>
                  <Link href={href({ sport: g.key })} className="chip" aria-current={group?.key === g.key ? "true" : undefined}>
                    <Icon name={g.icon} className="h-4 w-4" />
                    {g.name[lang]}
                  </Link>
                </li>
              ))}
              {selected && (
                <li><span className="chip" aria-current="true"><Icon name={sportIcon(selected.slug)} className="h-4 w-4" />{selected.name}</span></li>
              )}
            </ul>
          </nav>
          <form action={`/${lang}/kalendari#kalendari`} className="flex items-end gap-2">
            {group && <input type="hidden" name="sporti" value={group.key} />}
            {selected && <input type="hidden" name="disiplina" value={selected.slug} />}
            <label className="text-sm font-bold text-strong">
              {e.calendar.date}
              <FilterSelect
                name="muaji"
                value={month?.key ?? ""}
                label={e.calendar.date}
                className="mt-2 block w-60"
                options={[{ value: "", label: e.calendar.allDates }, ...monthOptions.map((m) => ({ value: m, label: monthName(m) }))]}
              />
            </label>
            <noscript><button type="submit" className="btn btn-ghost min-h-12">{e.calendar.apply}</button></noscript>
          </form>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-label">{month ? monthName(month.key) : e.calendar.upcoming}</h2>
          {upcoming.length > 0 && (
            <a href={`/api/fixtures/ics${group ? `?sport=${group.key}` : ""}`} className="link-arrow !whitespace-normal">
              <Icon name="download" className="h-4 w-4" />
              {c.addAll}
            </a>
          )}
        </div>
        {upcoming.length ? (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {upcoming.map((f) => <EventCard key={f.id} fixture={f} lang={lang} dict={dict} whatsapp={whatsapp} />)}
          </div>
        ) : (
          <p className="mt-6 border border-dashed border-line p-8 text-center text-ink/75">{e.calendar.none}</p>
        )}

        {results.length > 0 && (
          <section className="mt-14">
            <h2 className="section-label">{e.calendar.results}</h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {results.map((f) => (
                <li key={f.id} id={`aktiviteti-${f.id}`} className="flex scroll-mt-32 items-center gap-4 border border-line bg-card p-4">
                  <Icon name={sportIcon(f.discipline.slug)} className="h-6 w-6 shrink-0 text-blue-500" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink/60">
                      {f.discipline.name}{f.competition && <> · {f.competition}</>} · <time dateTime={f.startsAt}>{f.dayMonth}</time>
                    </p>
                    <p className="mt-0.5 font-display text-xl font-extrabold uppercase text-strong">
                      {f.eventName ?? <>{f.home} <span className="text-blue-500">{f.score}</span> {f.away}</>}
                    </p>
                    {f.eventName && f.notes && <p className="mt-0.5 text-sm text-ink/70">{f.notes}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </>
  );
}
