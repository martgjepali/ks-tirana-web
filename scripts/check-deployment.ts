import { readdir } from "node:fs/promises";
import { Pool } from "pg";

async function main() {
  if (process.env.VERCEL_ENV !== "production") return;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Set DATABASE_URL for the Vercel Production environment.");
  if ((process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32) {
    throw new Error("Set BETTER_AUTH_SECRET to a random secret of at least 32 characters in Vercel Production.");
  }

  const files = (await readdir("db/migrations")).filter((file) => file.endsWith(".sql")).sort();
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 8000 });
  try {
    const { rows } = await pool.query<{ name: string }>("SELECT name FROM public.schema_migrations");
    const applied = new Set(rows.map(({ name }) => name));
    const missing = files.filter((file) => !applied.has(file));
    if (missing.length > 0) throw new Error(`Apply the pending migrations to production before deploying: ${missing.join(", ")}`);
    // Test rows from `npm run demo:seed` are allowed on a preview, but the club should launch without them.
    const { rows: [demo] } = await pool.query<{ total: number }>(
      `SELECT ((SELECT count(*) FROM news WHERE is_demo) + (SELECT count(*) FROM fixtures WHERE is_demo)
             + (SELECT count(*) FROM academy_programs WHERE is_demo) + (SELECT count(*) FROM academy_staff WHERE is_demo)
             + (SELECT count(*) FROM projects WHERE is_demo))::int AS total`,
    );
    if (demo.total > 0) console.warn(`Warning: production still has ${demo.total} test rows. Remove them with: npm run demo:clear -- --remote`);
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") {
      throw new Error("Production has no schema_migrations table. Apply the repository migrations before deploying.");
    }
    throw error;
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Production deployment check failed.");
  process.exitCode = 1;
});
