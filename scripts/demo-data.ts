/**
 * Test content for presenting the site before the club's real data exists:
 * news, calendar (upcoming matches and competitions, results), Academy programs
 * and staff, international projects. Every row is flagged is_demo and visibly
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

/** A curated, visible photo of a discipline (no tagged people), for covers. */
async function coverOf(client: PoolClient, slug: string, offset = 0): Promise<string | null> {
  const { rows } = await client.query<{ id: string }>(
    `SELECT p.id FROM photos p JOIN disciplines d ON d.id = p.discipline_id
     WHERE d.slug = $1 AND p.is_published
       AND NOT EXISTS (SELECT 1 FROM photo_people pp WHERE pp.photo_id = p.id)
     ORDER BY (p.width > p.height) DESC, p.is_featured DESC, p.sort_order OFFSET $2 LIMIT 1`,
    [slug, offset],
  );
  return rows[0]?.id ?? null;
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

  // ------------------------------------------------------------------ news
  const news = [
    { slug: "test-basketboll-fitore", cat: "lajm", d: "basketboll-meshkuj", days: -1, sq: ["Test: Fitore në Pallatin e Sportit", "Ekipi i basketbollit fitoi ndeshjen e javës përpara tifozëve bardheblu."], en: ["Test: A win at the Sports Palace", "The basketball team won this week's game in front of the white-and-blue fans."] },
    { slug: "test-volejboll-kampionati", cat: "lajm", d: "volejboll-femra", days: -3, sq: ["Test: Volejbollistet nisin kampionatin", "Skuadra e volejbollit për femra hap sezonin e ri me një ndeshje në shtëpi."], en: ["Test: The volleyball team opens the season", "The women's volleyball team starts the new season with a home game."] },
    { slug: "test-akademia-regjistrimet", cat: "akademia", d: "atletike", days: -5, sq: ["Test: Regjistrimet në Akademi janë të hapura", "Prindërit mund të aplikojnë online për programet e sezonit të ri."], en: ["Test: Academy registration is open", "Parents can apply online for the new season's programmes."] },
    { slug: "test-intervista-trajneri", cat: "intervista", d: "not", days: -7, sq: ["Test: Intervistë me trajnerin e notit", "Si përgatiten notarët e rinj për garat e dimrit."], en: ["Test: An interview with the swimming coach", "How the young swimmers prepare for the winter meets."] },
    { slug: "test-klubi-njoftim", cat: "klubi", d: null, days: -9, sq: ["Test: Njoftim për shtypin", "Klubi njofton programin e aktiviteteve për muajin në vijim."], en: ["Test: Press release", "The club announces its programme of activities for the coming month."] },
    { slug: "test-nderkombetare-turneu", cat: "nderkombetare", d: "mundje-e-lire", days: -12, sq: ["Test: Mundësit në një turne ndërkombëtar", "Mundësit e klubit morën pjesë në një turne me ekipe nga rajoni."], en: ["Test: Wrestlers at an international tournament", "The club's wrestlers took part in a tournament with teams from the region."] },
  ];
  for (const [i, n] of news.entries()) {
    const discipline = n.d ? await disciplineId(client, n.d) : null;
    const cover = await coverOf(client, n.d ?? "volejboll-meshkuj", n.d ? 0 : 1);
    const body = (text: string, en: boolean) => en
      ? `${text}\n\nThis is test content for presenting the website. It will be replaced by the club's real news from the admin panel.`
      : `${text}\n\nKy është përmbajtje testimi për prezantimin e faqes. Do të zëvendësohet me lajmet e vërteta të klubit nga paneli i administrimit.`;
    await client.query(
      `INSERT INTO news (slug, title_sq, title_en, excerpt_sq, excerpt_en, body_sq, body_en, category, discipline_id, cover_photo_id, published_at, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::news_category, $9, $10, $11::timestamp AT TIME ZONE 'Europe/Tirane', true)`,
      [n.slug, n.sq[0], n.en[0], n.sq[1], n.en[1], body(n.sq[1], false), body(n.en[1], true), n.cat, discipline, cover, at(n.days, `1${i}:00`)],
    );
  }

  // -------------------------------------------------------------- fixtures
  type Row = { d: string; days: number; time: string; opponent?: string; home?: boolean; event?: string; status?: string; score?: [number, number]; competition?: string; notes?: [string, string] };
  const fixtures: Row[] = [
    // upcoming matches and competitions
    { d: "basketboll-meshkuj", days: 2, time: "18:00", opponent: "Ekipi Test A", home: true, competition: "Superliga (test)" },
    { d: "volejboll-femra", days: 4, time: "17:00", opponent: "Ekipi Test B", home: false, competition: "Kampionati (test)" },
    { d: "atletike", days: 6, time: "10:00", event: "Garë testimi në atletikë", competition: "Kampionati kombëtar (test)" },
    { d: "not", days: 9, time: "09:30", event: "Mitingu i notit (test)" },
    { d: "xhudo", days: 13, time: "11:00", event: "Turne testimi në xhudo" },
    { d: "basketboll-femra", days: 16, time: "19:00", opponent: "Ekipi Test C", home: true, competition: "Superliga (test)" },
    { d: "mundje-e-lire", days: 21, time: "12:00", event: "Kampionati i mundjes (test)" },
    { d: "volejboll-meshkuj", days: 27, time: "18:30", opponent: "Ekipi Test D", home: true, competition: "Kampionati (test)" },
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
      `INSERT INTO fixtures (discipline_id, opponent, event_name, is_home, starts_at, venue, competition, score_for, score_against, status, notes_sq, notes_en, is_demo)
       VALUES ($1, $2, $3, $4, $5::timestamp AT TIME ZONE 'Europe/Tirane', $6, $7, $8, $9, $10::fixture_status, $11, $12, true)`,
      [await disciplineId(client, f.d), f.opponent ?? null, f.event ?? null, f.home ?? true, at(f.days, f.time), VENUE, f.competition ?? null,
        f.score?.[0] ?? null, f.score?.[1] ?? null, f.status ?? "scheduled", f.notes?.[0] ?? null, f.notes?.[1] ?? null],
    );
  }

  // ------------------------------------------------------- academy programs
  const programs = [
    { slug: "test-basketboll-u12", d: "basketboll-meshkuj", sq: "Basketboll U12 (test)", en: "Basketball U12 (test)", min: 8, max: 12, sched: ["E hënë, e mërkurë, e premte · 17:00–18:30", "Mon, Wed, Fri · 17:00–18:30"] },
    { slug: "test-volejboll-u14", d: "volejboll-femra", sq: "Volejboll vajza U14 (test)", en: "Girls' volleyball U14 (test)", min: 10, max: 14, sched: ["E martë, e enjte · 16:30–18:00", "Tue, Thu · 16:30–18:00"] },
    { slug: "test-atletike-femije", d: "atletike", sq: "Atletikë për fëmijë (test)", en: "Kids' athletics (test)", min: 7, max: 12, sched: ["E martë, e shtunë · 10:00–11:30", "Tue, Sat · 10:00–11:30"] },
    { slug: "test-not-fillestar", d: "not", sq: "Not për fillestarë (test)", en: "Swimming for beginners (test)", min: 6, max: 10, sched: ["E hënë, e enjte · 18:00–19:00", "Mon, Thu · 18:00–19:00"] },
  ];
  for (const [i, p] of programs.entries()) {
    await client.query(
      `INSERT INTO academy_programs (discipline_id, slug, name_sq, name_en, description_sq, description_en, age_min, age_max, schedule_sq, schedule_en, venue, sort_order, is_published, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, true, true)`,
      [await disciplineId(client, p.d), p.slug, p.sq, p.en,
        "Program testimi për prezantimin e faqes.", "Test programme for presenting the website.",
        p.min, p.max, p.sched[0], p.sched[1], VENUE, 100 + i],
    );
  }

  // ---------------------------------------------------------- academy staff
  const staff = [
    { name: "Trajner Testimi A", d: "basketboll-meshkuj", role: ["Trajner i grupmoshës U12", "U12 coach"] },
    { name: "Trajnere Testimi B", d: "volejboll-femra", role: ["Trajnere e grupmoshës U14", "U14 coach"] },
    { name: "Trajner Testimi C", d: "atletike", role: ["Trajner i atletikës për fëmijë", "Kids' athletics coach"] },
    { name: "Trajnere Testimi D", d: "not", role: ["Trajnere e notit për fillestarë", "Beginners' swimming coach"] },
  ];
  for (const [i, m] of staff.entries()) {
    await client.query(
      `INSERT INTO academy_staff (full_name, role_sq, role_en, discipline_id, bio_sq, bio_en, sort_order, is_published, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true, true)`,
      [m.name, m.role[0], m.role[1], await disciplineId(client, m.d),
        "Profil testimi. Emri, fotoja dhe biografia do të shtohen nga paneli i administrimit.",
        "Test profile. The name, photo and biography will be added from the admin panel.", 100 + i],
    );
  }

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

  return { removed, added: `news: ${news.length}, fixtures: ${fixtures.length}, programs: ${programs.length}, staff: ${staff.length}, projects: ${projects.length}` };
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
