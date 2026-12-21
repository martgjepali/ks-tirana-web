"use server";

import { requireStaff } from "@/lib/admin/session";
import { AdminError, isPhotoId, opt, run } from "@/lib/admin/form";
import { savePhoto, withUploads } from "@/lib/admin/uploads";
import { query } from "@/lib/db/pool";
import { HERO_POSITIONS, isHeroKey } from "@/lib/heroes";

const base = "/admin/fotot-kryesore";

/** Sets the main photo of a page: a new upload wins over a photo chosen from the library. */
export async function saveHero(key: string, form: FormData) {
  const user = await requireStaff();
  if (!isHeroKey(key)) throw new AdminError("Faqja nuk njihet.");
  await run(`${base}#${key}`, async () => {
    await withUploads(async (client, undo) => {
      const upload = await savePhoto(form.get("file"), { userId: user.id }, { client, undo });
      const chosen = upload ?? opt(form, "photo_id");
      if (!chosen) throw new AdminError("Ngarkoni një foto ose zgjidhni një nga biblioteka.");
      if (!isPhotoId(chosen)) throw new AdminError("Fotoja nuk është e vlefshme.");
      const { rowCount } = await client.query("SELECT 1 FROM photos WHERE id = $1 FOR KEY SHARE", [chosen]);
      if (!rowCount) throw new AdminError("Fotoja nuk u gjet.");
      const requested = String(form.get("position") ?? "");
      const position = HERO_POSITIONS.some((p) => p.value === requested) ? requested : "center";
      await client.query(
        `INSERT INTO page_heroes (page, photo_id, position, updated_by) VALUES ($1, $2, $3, $4)
         ON CONFLICT (page) DO UPDATE SET photo_id = EXCLUDED.photo_id, position = EXCLUDED.position,
           updated_by = EXCLUDED.updated_by, updated_at = now()`,
        [key, chosen, position, user.id],
      );
    });
  }, undefined, "Fotoja u ruajt.");
}

/** Back to the automatic photo. */
export async function resetHero(key: string) {
  await requireStaff();
  if (!isHeroKey(key)) throw new AdminError("Faqja nuk njihet.");
  await run(`${base}#${key}`, async () => {
    await query("DELETE FROM page_heroes WHERE page = $1", [key]);
  }, undefined, "U rikthye fotoja automatike.");
}
