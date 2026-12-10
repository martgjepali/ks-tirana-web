/**
 * Attaches a photo to an Academy staff member (academy_staff), the same way an
 * upload in the admin would: auto-cropped black bars (phone screenshots),
 * resized, WebP, stored in the configured storage (local disk or Vercel Blob).
 *
 *   npm run staff:photo -- "Kevin Kumbulla" path/to/photo.jpg
 *   npm run staff:photo -- "Kevin Kumbulla" photo.jpg --remote   (non-local DATABASE_URL + STORAGE_DRIVER=blob)
 */
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { getPool } from "../lib/db/pool";
import { getStorage } from "../lib/storage";

try {
  process.loadEnvFile();
} catch {}

async function main() {
  const [name, file] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (!name || !file) {
    console.error('Usage: npm run staff:photo -- "<full name>" <image file> [--remote]');
    process.exit(1);
  }
  const host = new URL(process.env.DATABASE_URL ?? "postgres://localhost").hostname;
  if (!["localhost", "127.0.0.1", "::1"].includes(host) && !process.argv.includes("--remote")) {
    console.error(`DATABASE_URL points to ${host}. Add --remote to change staff there.`);
    process.exit(1);
  }

  const pool = getPool();
  const { rows } = await pool.query<{ id: number; photo_url: string | null }>(
    "SELECT id, photo_url FROM academy_staff WHERE lower(full_name) = lower($1)", [name],
  );
  if (rows.length !== 1) throw new Error(`Expected one staff member named "${name}", found ${rows.length}.`);

  // Trim the black bars a phone screenshot adds above and below the photo.
  const trimmed = await sharp(await readFile(file)).rotate().trim({ background: "#000000", threshold: 30 }).toBuffer();
  const out = await sharp(trimmed)
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer({ resolveWithObject: true });

  const key = `uploads/${randomUUID()}.webp`;
  await getStorage().put(key, out.data, "image/webp");
  const url = getStorage().url(key);
  await pool.query("UPDATE academy_staff SET photo_url = $1 WHERE id = $2", [url, rows[0].id]);
  console.log(`${name}: ${out.info.width}×${out.info.height} → ${url} (${getStorage().kind} storage on ${host})`);
  if (rows[0].photo_url) console.log(`Previous photo ${rows[0].photo_url} was replaced (file kept).`);
  await pool.end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
