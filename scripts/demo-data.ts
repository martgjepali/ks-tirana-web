/**
 * Test content for presenting the site before the club's real data exists:
 * the calendar (upcoming matches and competitions, results) and international
 * projects. News and the Academy have real content now. Every row is flagged is_demo and visibly
 * labelled as test content, so it is never mistaken for real club data.
 *
 *   npm run demo:seed                  add (or refresh) test content locally
 *   npm run demo:clear                 remove all test content locally
 *   npm run demo:seed -- --remote      the same against a non-local DATABASE_URL (e.g. the Neon preview)
 *
 * Dates are relative to today, so the calendar and home page always have
 * something upcoming and something recent. Real content entered in the admin is
 * never touched: only is_demo rows are written or deleted.
 */
import type { PoolClient } from "pg";
import { getPool, transaction } from "../lib/db/pool";

try {
  process.loadEnvFile();
} catch {}

const TABLES = ["news", "fixtures", "academy_programs", "academy_staff", "projects"] as const;

async function clear(client: PoolClient) {
  const counts: string[] = [];
  for (const table of TABLES) {
    const { rowCount } = await client.query(`DELETE FROM ${table} WHERE is_demo`);
    counts.push(`${table}: ${rowCount}`);
  }
  return counts.join(", ");
}

/** Disciplines that have different slugs on some databases (judo was added as "judo" in the admin). */
const ALIASES: Record<string, string[]> = { xhudo: ["xhudo", "judo"] };

async function disciplineId(client: PoolClient, slug: string): Promise<number> {
  const { rows } = await client.query<{ id: number }>(
    "SELECT id FROM disciplines WHERE slug = ANY($1) ORDER BY array_position($1, slug) LIMIT 1",
    [ALIASES[slug] ?? [slug]],
  );
  if (!rows[0]) throw new Error(`Discipline "${slug}" is missing. Run the photo import first.`);
  return rows[0].id;
}

/** "YYYY-MM-DD HH:MM" in Tirana time, `days` from today. */
function at(days: number, time: string) {
  const d = new Date(Date.now() + days * 86_400_000);
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Tirane", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return `${day} ${time}`;
}

const VENUE = 'Pallati i Sportit "Farie Hoti", Tiranë';

async function seed(client: PoolClient) {
  const removed = await clear(client);

  // News are real now (npm run import:news brings the club's previous articles): no test news.

  // -------------------------------------------------------------- fixtures
  type Row = { d: string; days: number; time: string; opponent?: string; home?: boolean; event?: string; status?: string; score?: [number, number]; competition?: string; notes?: [string, string];
    /** Entry and ticket booking (calendar cards): free entry, a price text, or online booking with a capacity. */
    entry?: "free" | "paid"; entryInfo?: [string, string]; tickets?: number };
  const fixtures: Row[] = [
    // upcoming matches and competitions
    { d: "basketboll-meshkuj", days: 2, time: "18:00", opponent: "Ekipi Test A", home: true, competition: "Superliga (test)", entry: "paid", entryInfo: ["Bileta 300 lekë (test)", "Tickets 300 ALL (test)"], tickets: 200 },
    { d: "volejboll-femra", days: 4, time: "17:00", opponent: "Ekipi Test B", home: false, competition: "Kampionati (test)" },
    { d: "atletike", days: 6, time: "10:00", event: "Garë testimi në atletikë", competition: "Kampionati kombëtar (test)", entry: "free" },
    { d: "not", days: 9, time: "09:30", event: "Mitingu i notit (test)", entry: "free" },
    { d: "xhudo", days: 13, time: "11:00", event: "Turne testimi në xhudo", entry: "free" },
    { d: "basketboll-femra", days: 16, time: "19:00", opponent: "Ekipi Test C", home: true, competition: "Superliga (test)", entry: "paid", entryInfo: ["Bileta në arkë, 200 lekë (test)", "Tickets at the gate, 200 ALL (test)"] },
    { d: "mundje-e-lire", days: 21, time: "12:00", event: "Kampionati i mundjes (test)", entry: "free" },
    { d: "volejboll-meshkuj", days: 27, time: "18:30", opponent: "Ekipi Test D", home: true, competition: "Kampionati (test)", entry: "paid", entryInfo: ["Bileta 200 lekë (test)", "Tickets 200 ALL (test)"], tickets: 150 },
    // results
    { d: "basketboll-meshkuj", days: -1, time: "18:00", opponent: "Ekipi Test E", home: true, status: "finished", score: [84, 77], competition: "Superliga (test)" },
    { d: "volejboll-femra", days: -4, time: "17:00", opponent: "Ekipi Test F", home: false, status: "finished", score: [3, 1], competition: "Kampionati (test)" },
    { d: "karate", days: -6, time: "10:00", event: "Turne testimi në karate", status: "finished", notes: ["2 medalje ari, 1 argjendi (test)", "2 gold, 1 silver (test)"] },
    { d: "volejboll-meshkuj", days: -10, time: "18:30", opponent: "Ekipi Test G", home: true, status: "finished", score: [2, 3], competition: "Kampionati (test)" },
    // a change
    { d: "basketboll-femra", days: 8, time: "19:00", opponent: "Ekipi Test H", home: false, status: "postponed", competition: "Superliga (test)" },
  ];
  for (const f of fixtures) {
    await client.query(
      `INSERT INTO fixtures (discipline_id, opponent, event_name, is_home, starts_at, venue, competition, score_for, score_against, status, notes_sq, notes_en,
                             entry, entry_info_sq, entry_info_en, tickets_enabled, ticket_capacity, is_demo)
       VALUES ($1, $2, $3, $4, $5::timestamp AT TIME ZONE 'Europe/Tirane', $6, $7, $8, $9, $10::fixture_status, $11, $12, $13::fixture_entry, $14, $15, $16, $17, true)`,
      [await disciplineId(client, f.d), f.opponent ?? null, f.event ?? null, f.home ?? true, at(f.days, f.time), VENUE, f.competition ?? null,
        f.score?.[0] ?? null, f.score?.[1] ?? null, f.status ?? "scheduled", f.notes?.[0] ?? null, f.notes?.[1] ?? null,
        f.entry ?? null, f.entryInfo?.[0] ?? null, f.entryInfo?.[1] ?? null, Boolean(f.tickets), f.tickets ?? null],
    );
  }

  // The Academy has real programmes and coaches (migration 0014): no test rows for them.

  // --------------------------------------------------------------- projects
  const projects = [
    { slug: "test-bashkepunim-nderkombetar", kind: "international", sq: "Bashkëpunim ndërkombëtar (test)", en: "International cooperation (test)", partner: "Klub partner (test)", country: "—", period: ["2026", "2026"] },
    { slug: "test-projekt-komunitar", kind: "project", sq: "Projekt për komunitetin (test)", en: "Community project (test)", partner: "Bashkia Tiranë", country: "Shqipëri", period: ["2026–2027", "2026–2027"] },
  ];
  for (const [i, p] of projects.entries()) {
    await client.query(
      `INSERT INTO projects (kind, slug, title_sq, title_en, partner, country, period_sq, period_en, summary_sq, summary_en, sort_order, is_published, is_demo)
       VALUES ($1::project_kind, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true, true)`,
      [p.kind, p.slug, p.sq, p.en, p.partner, p.country, p.period[0], p.period[1],
        "Përmbajtje testimi. Projektet e vërteta të klubit shtohen nga paneli i administrimit.",
        "Test content. The club's real projects are added from the admin panel.", 100 + i],
    );
  }

  return { removed, added: `fixtures: ${fixtures.length}, projects: ${projects.length}` };
}

async function main() {
  const command = process.argv[2];
  if (command !== "seed" && command !== "clear") {
    console.error("Usage: tsx scripts/demo-data.ts seed|clear [--remote]");
    process.exit(1);
  }
  const host = new URL(process.env.DATABASE_URL ?? "postgres://localhost").hostname;
  const local = ["localhost", "127.0.0.1", "::1"].includes(host);
  if (!local && !process.argv.includes("--remote")) {
    console.error(`DATABASE_URL points to ${host}, not this computer. Add --remote to change test content there.`);
    process.exit(1);
  }
  if (command === "clear") {
    const removed = await transaction(clear);
    console.log(`Removed test content (${removed}) on ${host}.`);
  } else {
    const { removed, added } = await transaction(seed);
    console.log(`Test content on ${host}. Replaced: ${removed}. Added: ${added}.`);
  }
  await getPool().end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
