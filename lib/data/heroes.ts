import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { query } from "@/lib/db/pool";
import { heroPositionCss, PAGE_HEROES, type HeroKey } from "@/lib/heroes";
import { pick, type Locale } from "./locale";
import { PHOTO_COLUMNS, toPhotoRef, type PhotoRef, type PhotoRow } from "./photos";
import { getHeroPhoto } from "./site";
import { photoVisible } from "./visibility";

export type PageHeroPhoto = { photo: PhotoRef | null; position: string };

/** Photos chosen in /admin → Fotot kryesore, by page key. */
const getChosenHeroes = cache(async (lang: Locale): Promise<Map<string, PageHeroPhoto>> => {
  await connection();
  try {
    const rows = await query<PhotoRow & { page: string; hero_position: string }>(
      `SELECT h.page, h.position AS hero_position, ${PHOTO_COLUMNS("ph")}
       FROM page_heroes h JOIN photos ph ON ph.id = h.photo_id
       WHERE ${photoVisible("ph")}`,
    );
    return new Map(rows.map((r) => [r.page, { photo: toPhotoRef(r, lang), position: heroPositionCss(r.hero_position) }]));
  } catch {
    // Not migrated yet: every page keeps its automatic photo.
    return new Map();
  }
});

/** The main photo of a page (or of a photo band inside it): the admin's choice, else the automatic one. */
export async function getPageHero(lang: Locale, key: HeroKey, position = "center 35%"): Promise<PageHeroPhoto> {
  const chosen = (await getChosenHeroes(lang)).get(key);
  if (chosen) return chosen;
  const [discipline, index] = PAGE_HEROES.find((h) => h.key === key)!.fallback;
  return { photo: await getHeroPhoto(lang, discipline, index), position };
}

export type GalleryPhoto = { photo: PhotoRef; caption: string | null };

/** Home page history carousel from /admin → Karuseli i historisë. */
export const getHomeGallery = cache(async (lang: Locale): Promise<GalleryPhoto[]> => {
  await connection();
  try {
    const rows = await query<PhotoRow & { caption_sq: string | null; caption_en: string | null }>(
      `SELECT g.caption_sq, g.caption_en, ${PHOTO_COLUMNS("ph")}
       FROM home_gallery g JOIN photos ph ON ph.id = g.photo_id
       WHERE g.is_published AND ${photoVisible("ph")}
       ORDER BY g.sort_order, g.id`,
    );
    return rows.map((r) => ({ photo: toPhotoRef(r, lang), caption: pick(r, "caption", lang) }));
  } catch {
    return [];
  }
});
