import Image from "next/image";
import Link from "next/link";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { CLUB, ticketHref, ticketsOpen, type Fixture } from "@/lib/data/site";
import { SPORT_GROUPS } from "@/lib/sport-groups";
import { Icon, type IconName } from "./Icons";
import { Jersey } from "./Jersey";

type Events = Dictionary["events"];

export function sportIcon(slug: string): IconName {
  return SPORT_GROUPS.find((g) => g.slugs.includes(slug))?.icon ?? "trophy";
}

/** A team's mark: the official crest for KS Tirana, the uploaded logo for the opponent, else a plain jersey. */
function TeamMark({ name, logo, size }: { name: string; logo: string | null; size: "md" | "lg" }) {
  const box = size === "lg" ? "h-16 w-16 lg:h-20 lg:w-20" : "h-12 w-12";
  if (name === CLUB) {
    return <Image src="/images/ks-tirana-crest.png" alt="" width={80} height={98} className={`${box} shrink-0 object-contain`} />;
  }
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element -- logo uploaded in admin, already resized
    return <img src={logo} alt="" className={`${box} shrink-0 object-contain`} loading="lazy" />;
  }
  return <Jersey club={false} className={box} />;
}

/** "KS TIRANA [crest] VS [logo] OPPONENT", as in the Next Match card. */
export function MatchTeams({ fixture, vs, size = "md", tone = "light" }: { fixture: Fixture; vs: string; size?: "md" | "lg"; tone?: "light" | "dark" }) {
  const teams = [fixture.home, fixture.away];
  const name = `font-display font-extrabold uppercase leading-[0.95] ${size === "lg" ? "text-2xl lg:text-[1.75rem]" : "text-xl"}`;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 sm:gap-3">
      {teams.map((team, i) => {
        const logo = team === CLUB ? null : fixture.opponentLogo;
        return (
          // Crest above the name, so long names wrap between words instead of inside them.
          <div key={i} className={`flex min-w-0 flex-col items-center gap-2 text-center ${i === 0 ? "" : "order-3"}`}>
            <TeamMark name={team} logo={logo} size={size} />
            <span className={`${name} min-w-0 max-w-full hyphens-auto break-words`}>{team}</span>
          </div>
        );
      })}
      <span className={`order-2 self-center font-display font-extrabold ${size === "lg" ? "text-3xl" : "text-2xl"} ${tone === "light" ? "text-white/60" : "text-ink/40"}`}>{vs}</span>
    </div>
  );
}

/** "Hyrje e lirë / Free Entry" label, or the entry text (price) staff typed. */
export function EntryBadge({ fixture, t, tone = "dark" }: { fixture: Fixture; t: Events["tickets"]; tone?: "light" | "dark" }) {
  if (fixture.entry === "free") {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-display text-sm font-extrabold uppercase tracking-wide ${tone === "light" ? "bg-white text-blue-600" : "bg-emerald-600 text-white"}`}>
        <Icon name="check" className="h-3.5 w-3.5" />
        {t.free}
        {fixture.entryInfo && <span className="font-sans text-xs font-semibold normal-case tracking-normal opacity-80">· {fixture.entryInfo}</span>}
      </span>
    );
  }
  if (!fixture.entryInfo) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${tone === "light" ? "text-white/85" : "text-ink/75"}`}>
      <Icon name="ticket" className="h-4 w-4 shrink-0" />
      {fixture.entryInfo}
    </span>
  );
}

/** "Rezervo biletën / Book Tickets", when booking is on; "Sold out" when every seat is taken. */
export function TicketButton({ fixture, lang, t, variant = "primary", whatsapp }: {
  fixture: Fixture; lang: Locale; t: Events["tickets"]; variant?: "primary" | "white";
  /** WhatsApp booking link from admin → Cilësimet, for paid matches without online booking. */
  whatsapp?: string | null;
}) {
  const upcoming = fixture.isUpcoming;
  if (upcoming && whatsapp && !fixture.tickets.enabled && !fixture.tickets.url && !fixture.eventName && fixture.entry !== "free") {
    return (
      <a href={whatsapp} target="_blank" rel="noreferrer" className={`btn ${variant === "white" ? "btn-white" : "btn-primary"}`}>
        <Icon name="ticket" className="h-5 w-5" />
        {t.book}
      </a>
    );
  }
  if (!upcoming || (!fixture.tickets.enabled && !fixture.tickets.url)) return null;
  if (!ticketsOpen(fixture)) {
    return <span className="btn cursor-default border border-current/30 bg-transparent opacity-70">{t.soldOut}</span>;
  }
  const href = ticketHref(lang, fixture);
  const external = /^https?:/.test(href);
  return (
    <Link href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className={`btn ${variant === "white" ? "btn-white" : "btn-primary"}`}>
      <Icon name="ticket" className="h-5 w-5" />
      {fixture.tickets.url ? t.buy : t.book}
    </Link>
  );
}

/**
 * Calendar event card: discipline and competition, the two teams with their
 * marks (or the event's name), date and time, venue, entry information and the
 * ticket button.
 */
export function EventCard({ fixture: f, lang, dict, whatsapp }: { fixture: Fixture; lang: Locale; dict: Dictionary; whatsapp?: string | null }) {
  const e = dict.events;
  const status = dict.audit.calendar.status;
  const changed = f.status === "postponed" || f.status === "cancelled";
  const hasTickets = f.isUpcoming && (f.tickets.enabled || Boolean(f.tickets.url) || (Boolean(whatsapp) && !f.eventName && f.entry !== "free"));
  return (
    <article id={`aktiviteti-${f.id}`} className="flex scroll-mt-32 flex-col border border-line bg-card shadow-[var(--shadow-card)]">
      <header className="stripes flex items-center justify-between gap-3 bg-navy-900 px-5 py-3 text-white">
        <Link href={`/${lang}/sportet/${f.discipline.slug}`} className="flex min-w-0 items-center gap-2 font-display text-lg font-extrabold uppercase tracking-wide hover:underline">
          <Icon name={sportIcon(f.discipline.slug)} className="h-5 w-5 shrink-0" />
          <span className="truncate">{f.discipline.name}</span>
        </Link>
        {(changed || f.status === "live") && (
          <span className={`shrink-0 px-2 py-0.5 text-xs font-bold uppercase ${f.status === "live" ? "bg-red-600" : "bg-gold-400 text-navy-900"}`}>{status[f.status]}</span>
        )}
      </header>
      <div className="flex flex-1 flex-col gap-4 p-5">
        {f.competition && <p className="text-sm font-bold uppercase tracking-wide text-blue-600 [:root[data-theme=dark]_&]:text-sky-300">{f.competition}</p>}
        {f.eventName ? (
          <h3 className="text-[1.75rem] text-strong">{f.eventName}</h3>
        ) : (
          <div className="text-strong"><MatchTeams fixture={f} vs={dict.calendar.vs} tone="dark" /></div>
        )}
        <dl className={`mt-auto grid gap-2 border-t border-line pt-4 text-sm ${changed ? "opacity-60" : ""}`}>
          <div className="flex items-center gap-2.5">
            <dt><Icon name="calendar" className="h-4 w-4 text-blue-500" /><span className="sr-only">{e.calendar.date}</span></dt>
            <dd className="font-display text-xl font-extrabold uppercase text-strong">
              <time dateTime={f.startsAt}>{f.weekday}, {f.day} · {f.time}</time>
            </dd>
          </div>
          {f.venue && (
            <div className="flex items-center gap-2.5">
              <dt><Icon name="pin" className="h-4 w-4 text-blue-500" /></dt>
              <dd className="text-ink/80">{f.venue}</dd>
            </div>
          )}
          {f.notes && <dd className="whitespace-pre-line text-ink/70">{f.notes}</dd>}
        </dl>
        <div className="flex flex-wrap items-center gap-3">
          <EntryBadge fixture={f} t={e.tickets} />
          {f.tickets.enabled && !f.tickets.url && f.tickets.remaining !== null && f.tickets.remaining > 0 && f.status === "scheduled" && (
            <span className="text-xs font-semibold text-ink/60">{e.tickets.left.replace("{n}", String(f.tickets.remaining))}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TicketButton fixture={f} lang={lang} t={e.tickets} whatsapp={whatsapp} />
          {f.status === "scheduled" && (
            <a href={`/api/fixtures/${f.id}/ics`} className="btn btn-ghost min-h-12 !px-4" title={e.calendar.addCalendar}>
              <Icon name="download" className="h-5 w-5" />
              {/* Icon only next to a ticket button, so the two fit on one line. */}
              <span className={hasTickets ? "sr-only" : undefined}>{e.calendar.addCalendar}</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
