/**
 * Imports the news of the club's previous WordPress website (www.kstirana.al)
 * so they do not have to be re-published by hand.
 *
 *   npm run import:news                     all posts, into the local database
 *   npm run import:news -- --limit 10       only the newest 10
 *   npm run import:news -- --remote         a non-local DATABASE_URL (e.g. Neon; use STORAGE_DRIVER=blob)
 *
 * Each post brings its full title, its original date and its featured photo
 * (through the normal photo pipeline: 3 WebP sizes + blur). The old posts have
 * no body text, so the article shows the title and the photo. The discipline
 * is guessed from the title ("Volejboll femra | …"). Safe to re-run: posts
 * already imported (same slug) are skipped, and the same photo is never stored twice.
 */
import { createHash, randomUUID } from "node:crypto";
import { getPool } from "../lib/db/pool";
import { processPhoto, PHOTO_SIZES, type PhotoSize } from "../lib/images/process";
import { getStorage } from "../lib/storage";
import { slugify } from "./import/text";

try {
  process.loadEnvFile();
} catch {}

const SOURCE = "https://www.kstirana.al";

/** Title keywords → discipline slugs (the first one that exists in the database wins). */
const DISCIPLINES: [RegExp, string[]][] = [
  [/volejboll\s+(p[eë]r\s+)?femra/i, ["volejboll-femra"]],
  [/volejboll\s+(p[eë]r\s+)?meshkuj/i, ["volejboll-meshkuj"]],
  [/basketboll\s+(p[eë]r\s+)?femra/i, ["basketboll-femra"]],
  [/basketboll\s+(p[eë]r\s+)?meshkuj/i, ["basketboll-meshkuj"]],
  [/atlet|maraton/i, ["atletike"]],
  [/mund(je|[eë]s)/i, ["mundje-e-lire", "mundje-greko-romake"]],
  [/\bshah/i, ["shah"]],
  [/xhudo|judo/i, ["judo", "xhudo"]],
  [/\bboks/i, ["boks"]],
  [/taekwondo/i, ["taekwondo"]],
  [/pesh[eë]ngrit/i, ["peshengritje"]],
  [/[cç]ikliz/i, ["ciklizem"]],
  [/\bqitje/i, ["qitje"]],
  [/\bnot(ar|i\b|\b)/i, ["not"]],
];

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", laquo: "«", raquo: "»" };
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") return String.fromCodePoint(code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
    return ENTITIES[code.toLowerCase()] ?? m;
  });

type Post = { id: number; date: string; slug: string; link: string; featured_media: number };

async function json<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": "KS Tirana news import" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

/** The API shortens titles; the article page's <title> has the whole one. */
async function fullTitle(post: Post): Promise<string> {
  const html = await (await fetch(post.link, { headers: { "User-Agent": "KS Tirana news import" } })).text();
  const title = html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ?? html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
  return decode(title).replace(/\s*-\s*K\.S\. Tirana\s*$/i, "").replace(/\s+/g, " ").trim();
}

async function main() {
  const args = process.argv.slice(2);
  const limitArg = args.indexOf("--limit");
  const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : Infinity;
  const host = new URL(process.env.DATABASE_URL ?? "postgres://localhost").hostname;
  if (!["localhost", "127.0.0.1", "::1"].includes(host) && !args.includes("--remote")) {
    console.error(`DATABASE_URL points to ${host}. Add --remote to import there.`);
    process.exit(1);
  }

  const posts: Post[] = [];
  for (let page = 1; posts.length < limit; page++) {
    const batch = await json<Post[]>(`${SOURCE}/wp-json/wp/v2/posts?per_page=20&page=${page}&_fields=id,date,slug,link,featured_media`).catch(() => []);
    if (batch.length === 0) break;
    posts.push(...batch);
  }
  const selected = posts.slice(0, limit);
  const mediaIds = selected.map((p) => p.featured_media).filter(Boolean);
  const media = new Map<number, string>();
  for (let i = 0; i < mediaIds.length; i += 50) {
    const items = await json<{ id: number; source_url: string }[]>(
      `${SOURCE}/wp-json/wp/v2/media?include=${mediaIds.slice(i, i + 50).join(",")}&per_page=50&_fields=id,source_url`,
    );
    for (const m of items) media.set(m.id, m.source_url);
  }

  const pool = getPool();
  const storage = getStorage();
  const { rows: disciplineRows } = await pool.query<{ id: number; slug: string }>("SELECT id, slug FROM disciplines");
  const disciplineBySlug = new Map(disciplineRows.map((d) => [d.slug, d.id]));
  let added = 0;
  let skipped = 0;
  const problems: string[] = [];

  for (const post of selected) {
    try {
      const title = await fullTitle(post);
      const slug = slugify(decodeURIComponent(post.slug)) || slugify(title);
      const { rowCount: exists } = await pool.query("SELECT 1 FROM news WHERE slug = $1", [slug]);
      if (exists) {
        skipped++;
        continue;
      }
      const match = DISCIPLINES.find(([pattern]) => pattern.test(title));
      const disciplineId = match ? match[1].map((s) => disciplineBySlug.get(s)).find((id) => id !== undefined) ?? null : null;

      let coverId: string | null = null;
      const imageUrl = media.get(post.featured_media);
      if (imageUrl) {
        const data = Buffer.from(await (await fetch(imageUrl)).arrayBuffer());
        const sha256 = createHash("sha256").update(data).digest("hex");
        const { rows: [existing] } = await pool.query<{ id: string }>("SELECT id FROM photos WHERE sha256 = $1", [sha256]);
        coverId = existing?.id ?? null;
        if (!coverId) {
          const processed = await processPhoto(data);
          coverId = randomUUID();
          const storageKey = `photos/${coverId}`;
          for (const size of Object.keys(PHOTO_SIZES) as PhotoSize[]) {
            await storage.put(`${storageKey}/${size}.webp`, processed.variants[size].data, "image/webp");
          }
          await pool.query(
            `INSERT INTO photos (id, discipline_id, sha256, storage_key, width, height, blur_data_url, taken_at, alt_sq, is_published, source_paths)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamp AT TIME ZONE 'Europe/Tirane', $9, true, $10)`,
            [coverId, disciplineId, sha256, storageKey, processed.width, processed.height, processed.blurDataUrl,
              processed.takenAtLocal, title, [imageUrl]],
          );
        }
      }

      // WordPress dates are the site's local time (Tirana).
      await pool.query(
        `INSERT INTO news (slug, title_sq, body_sq, category, discipline_id, cover_photo_id, published_at)
         VALUES ($1, $2, '', 'lajm', $3, $4, $5::timestamp AT TIME ZONE 'Europe/Tirane')
         ON CONFLICT (slug) DO NOTHING`,
        [slug, title.slice(0, 300), disciplineId, coverId, post.date],
      );
      added++;
      process.stdout.write(`\r  ${added} imported, ${skipped} already there`);
    } catch (error) {
      problems.push(`${post.link}: ${error instanceof Error ? error.message : error}`);
    }
  }
  console.log(`\nImported ${added} news, skipped ${skipped} already imported, ${problems.length} problems (${host}).`);
  problems.forEach((p) => console.log(`  ! ${p}`));
  await pool.end();
  if (problems.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
