import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import { getDisciplines } from "@/lib/data/sports";
import { getFixturesForMonth, getHeroPhoto, TZ, type Fixture } from "@/lib/data/site";
import { getSiteSettings } from "@/lib/data/club";
import { whatsappLink } from "@/lib/club";
import { Icon } from "@/components/Icons";
import { MediaImage } from "@/components/MediaImage";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, pageUrl } from "@/lib/seo";
import { SPORT_GROUPS } from "@/lib/sport-groups";

export async function generateMetadata({ params }: PageProps<"/[lang]/kalendari">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = (await getDictionary(lang)).calendar;
  return pageMetadata(lang, "/kalendari", `${c.hero.title[0]} · KS Tirana`, c.hero.subtitle);
}

function rows(lang: string, fixtures: Fixture[], labels: Record<Fixture["status"], string>, vs: string, calendar: string) {
  return (
    <ul className="mt-4 divide-y divide-line border-y border-line">
      {fixtures.map((f) => (
        <li key={f.id} id={`aktiviteti-${f.id}`} className="grid gap-2 py-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-start">
          <time dateTime={f.startsAt} className="font-bold text-blue-600">{f.dayMonth} · {f.time}</time>
          <div className="min-w-0">
            <p className="text-sm text-ink/70">
              <Link href={`/${lang}/sportet/${f.discipline.slug}`} className="hover:text-blue-600 hover:underline">{f.discipline.name}</Link>
              {f.competition && <> · {f.competition}</>}
            </p>
            <p className="font-extrabold break-words text-strong">{f.eventName ?? `${f.home} ${f.score ?? vs} ${f.away}`}</p>
            {f.venue && <p className="mt-1 text-sm text-ink/75">{f.venue}</p>}
            {f.notes && <p className="mt-1 whitespace-pre-line text-sm text-ink/75">{f.notes}</p>}
          </div>
          <div className="flex items-center gap-3 sm:justify-end">
            <span className="bg-surface px-2 py-1 text-xs font-bold text-strong">{labels[f.status]}</span>
            {f.status === "scheduled" && <a href={`/api/fixtures/${f.id}/ics`} className="grid h-11 w-11 place-items-center text-blue-600" aria-label={calendar}><Icon name="download" className="h-5 w-5" /></a>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function CalendarPage({ params, searchParams }: PageProps<"/[lang]/kalendari">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const sp = await searchParams;
  const now = new Date();
  const formatted = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit" }).format(now);
  const [year, month] = (typeof sp.muaji === "string" && /^(19\d{2}|2\d{3})-(0[1-9]|1[0-2])$/.test(sp.muaji) ? sp.muaji : formatted).split("-").map(Number);
  const [dict, disciplines, hero, settings] = await Promise.all([
    getDictionary(lang), getDisciplines(lang), getHeroPhoto(lang, "basketboll-meshkuj", 2), getSiteSettings(),
  ]);
  const selected = disciplines.find((d) => d.slug === sp.disiplina);
  // Sport tabs from the design ("Të gjitha · Basketboll · Volejboll · …"); a single discipline wins over a tab.
  const group = selected ? undefined : SPORT_GROUPS.find((g) => g.key === sp.sporti);
  const fixtures = await getFixturesForMonth(lang, year, month, selected ? [selected.slug] : group ? group.slugs : null);
  const c = dict.calendar;
  const t = dict.audit.calendar;
  const upcoming = fixtures.filter((f) => (f.status === "scheduled" && Date.parse(f.startsAt) >= +now) || (f.status === "live" && Date.parse(f.startsAt) >= +now - 14400000));
  const results = fixtures.filter((f) => f.status === "finished" && Date.parse(f.startsAt) <= +now).reverse();
  const postponed = fixtures.filter((f) => f.status === "postponed" || f.status === "cancelled");
  const start = new Date(Date.UTC(year, month - 1, 1));
  const monthKey = (d: Date) => d.toISOString().slice(0, 7);
  const filterQuery = selected ? `&disiplina=${selected.slug}` : group ? `&sporti=${group.key}` : "";
  const monthLink = (step: number) => `/${lang}/kalendari?muaji=${monthKey(new Date(Date.UTC(year, month - 1 + step, 1)))}${filterQuery}#kalendari`;
  const groupLink = (key?: string) => `/${lang}/kalendari?muaji=${monthKey(new Date(Date.UTC(year, month - 1, 1)))}${key ? `&sporti=${key}` : ""}#kalendari`;
  // Month grid: Monday-first weeks; each day with activities links to its first one.
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leading = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const firstOnDay = new Map<number, Fixture>();
  for (const f of fixtures) if (!firstOnDay.has(f.dayOfMonth)) firstOnDay.set(f.dayOfMonth, f);
  const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const isToday = (day: number) => todayKey === `${monthKey(start)}-${String(day).padStart(2, "0")}`;
  const monthLabel = new Intl.DateTimeFormat(lang === "sq" ? "sq-AL" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(start);
  const structured = upcoming.filter((f) => f.status === "scheduled" && f.venue).map((f) => ({
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: f.eventName ?? `${f.home} ${c.vs} ${f.away}`,
    startDate: f.startsAt,
    sport: f.discipline.name,
    location: { "@type": "Place", name: f.venue },
    url: `${pageUrl(lang, "/kalendari")}?muaji=${monthKey(start)}#aktiviteti-${f.id}`,
  }));

  return (
    <>
      {structured.length > 0 && <JsonLd data={structured} />}
      <section className="grid bg-navy-900 text-white lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-12 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
          <h1 className="display text-4xl [overflow-wrap:anywhere] sm:text-6xl">{c.hero.title[0]}</h1>
          <p className="mt-4 max-w-lg text-white/90">{c.hero.subtitle}</p>
        </div>
        {hero && <MediaImage photo={hero} alt="" sizes="(min-width: 1024px) 50vw, 100vw" priority className="min-h-48 lg:min-h-72" position="center 30%" />}
      </section>
      <section id="kalendari" className="wrap wrap-medium scroll-mt-24 py-8 lg:py-12">
        <nav className="mb-5 flex flex-wrap gap-2" aria-label={c.filterSport}>
          <Link href={groupLink()} className="chip" aria-current={!group && !selected ? "true" : undefined}>{t.allSports}</Link>
          {SPORT_GROUPS.map((g) => (
            <Link key={g.key} href={groupLink(g.key)} className="chip" aria-current={group?.key === g.key ? "true" : undefined}>
              <Icon name={g.icon} className="h-4 w-4" />
              {g.name[lang]}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <form action={`/${lang}/kalendari#kalendari`} className="flex w-full items-end gap-2 sm:w-auto">
            <input type="hidden" name="muaji" value={monthKey(start)} />
            <label className="min-w-0 flex-1 text-sm font-bold text-strong">
              {c.filterSport}
              <select name="disiplina" className="field mt-1 block" defaultValue={selected?.slug ?? ""}>
                <option value="">{c.all}</option>
                {disciplines.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
              </select>
            </label>
            <button className="btn btn-ghost min-h-11" type="submit">{t.filter}</button>
          </form>
          <nav className="flex items-center gap-3 text-sm font-extrabold text-strong" aria-label={t.month}>
            <Link href={monthLink(-1)} aria-label={c.prevMonth} className="grid h-11 w-11 place-items-center border border-line text-blue-600"><Icon name="chevronRight" className="h-5 w-5 rotate-180" /></Link>
            <span className="capitalize">{monthLabel}</span>
            <Link href={monthLink(1)} aria-label={c.nextMonth} className="grid h-11 w-11 place-items-center border border-line text-blue-600"><Icon name="chevronRight" className="h-5 w-5" /></Link>
          </nav>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
        <section className="pt-7">
          <h2 className="text-2xl font-extrabold text-strong sm:text-3xl">{c.upcoming}</h2>
          {upcoming.length ? rows(lang, upcoming, t.status, c.vs, t.addCalendar) : <p className="mt-3 text-ink/75">{t.emptyUpcoming}</p>}
          {settings.tickets.enabled && upcoming.some((f) => !f.eventName) && (
            <a className="btn btn-primary mt-5" href={whatsappLink(settings.tickets.whatsapp, c.tickets.message)} target="_blank" rel="noreferrer">
              <Icon name="ticket" className="h-5 w-5" />{c.tickets.reserve.join(" ")}
            </a>
          )}
        </section>
        <section className="pt-8">
          <h2 className="text-2xl font-extrabold text-strong sm:text-3xl">{t.results}</h2>
          {results.length ? rows(lang, results, t.status, c.vs, t.addCalendar) : <p className="mt-3 text-ink/75">{t.emptyResults}</p>}
        </section>
        {postponed.length > 0 && <section className="pt-8"><h2 className="text-2xl font-extrabold text-strong">{t.changes}</h2>{rows(lang, postponed, t.status, c.vs, t.addCalendar)}</section>}
        </div>
        <aside className="order-first pt-7 lg:order-none">
          <div className="lg:sticky lg:top-28">
            <p className="text-center text-sm font-extrabold capitalize text-strong">{monthLabel}</p>
            <ol className="mt-3 grid grid-cols-7 gap-1 text-center text-sm" aria-label={monthLabel}>
              {t.weekdays.map((d, i) => (
                <li key={`w${i}`} aria-hidden className="pb-1 text-xs font-bold text-ink/50">{d}</li>
              ))}
              {Array.from({ length: leading }, (_, i) => <li key={`e${i}`} aria-hidden />)}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const first = firstOnDay.get(day);
                const ring = isToday(day) ? " ring-2 ring-blue-500 ring-inset" : "";
                return (
                  <li key={day}>
                    {first ? (
                      <a
                        href={`#aktiviteti-${first.id}`}
                        aria-label={t.dayEvents.replace("{day}", first.dayMonth)}
                        className={`grid aspect-square place-items-center rounded-sm bg-blue-500 font-bold text-white transition hover:bg-blue-600${ring}`}
                      >
                        {day}
                      </a>
                    ) : (
                      <span className={`grid aspect-square place-items-center rounded-sm text-ink/70${ring}`}>{day}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
        </div>
      </section>
    </>
  );
}
