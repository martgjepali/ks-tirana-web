import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../../../dictionaries";
import { getBookableFixture, ticketsOpen } from "@/lib/data/site";
import { BookingForm } from "@/components/BookingForm";
import { EntryBadge, MatchTeams, sportIcon } from "@/components/EventCard";
import { Icon } from "@/components/Icons";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/kalendari/bileta/[id]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return { ...pageMetadata(lang, "/kalendari", `${dict.events.booking.title} · KS Tirana`, dict.events.calendar.intro), robots: { index: false } };
}

/** "Rezervo biletën": the activity's card and the booking form (when booking is open). */
export default async function BookingPage({ params }: PageProps<"/[lang]/kalendari/bileta/[id]">) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !/^\d{1,9}$/.test(id)) notFound();
  const [dict, fixture] = await Promise.all([getDictionary(lang), getBookableFixture(lang, Number(id))]);
  if (!fixture || !fixture.isHome || (!fixture.tickets.enabled && !fixture.tickets.url)) notFound();
  const b = dict.events.booking;
  const open = ticketsOpen(fixture) && !fixture.tickets.url;
  const max = Math.max(1, Math.min(fixture.tickets.maxPerBooking, fixture.tickets.remaining ?? fixture.tickets.maxPerBooking));

  return (
    <section className="wrap wrap-medium py-8 lg:py-12">
      <Link href={`/${lang}/kalendari#aktiviteti-${fixture.id}`} className="link-arrow">
        <Icon name="arrowLeft" className="h-4 w-4" />
        {b.back}
      </Link>
      <h1 className="display mt-4 text-5xl text-strong lg:text-6xl">{b.title}</h1>

      <div className="stripes mt-6 bg-navy-900 p-6 text-white lg:p-8">
        <p className="flex flex-wrap items-center gap-2 font-display text-lg font-extrabold uppercase tracking-wide text-white/85">
          <Icon name={sportIcon(fixture.discipline.slug)} className="h-5 w-5" />
          {fixture.discipline.name}{fixture.competition && <> · {fixture.competition}</>}
        </p>
        <div className="mt-5">
          {fixture.eventName ? <p className="display text-4xl">{fixture.eventName}</p> : <MatchTeams fixture={fixture} vs={dict.calendar.vs} size="lg" />}
        </div>
        <p className="mt-6 font-display text-2xl font-extrabold uppercase">
          <time dateTime={fixture.startsAt}>{fixture.weekday}, {fixture.day} · {fixture.time}</time>
        </p>
        {fixture.venue && <p className="mt-2 flex items-center gap-2 text-white/85"><Icon name="pin" className="h-4 w-4" />{fixture.venue}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <EntryBadge fixture={fixture} t={dict.events.tickets} tone="light" />
          {open && fixture.tickets.remaining !== null && (
            <span className="text-sm font-semibold text-white/85">{dict.events.tickets.left.replace("{n}", String(fixture.tickets.remaining))}</span>
          )}
        </div>
      </div>

      <div className="mt-8 border border-line bg-[#eef3fa] p-6 lg:p-8 [:root[data-theme=dark]_&]:bg-surface">
        {open ? (
          <BookingForm dict={dict} lang={lang} fixtureId={fixture.id} max={max} />
        ) : (
          <p className="text-lg font-bold text-strong">{fixture.tickets.remaining === 0 ? b.soldOut : b.closed}</p>
        )}
      </div>
    </section>
  );
}
