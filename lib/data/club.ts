import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { query } from "@/lib/db/pool";
import { mergeSettings, type SiteSettings } from "@/lib/club";
import { pick, type Locale } from "./locale";
import { PHOTO_COLUMNS, toPhotoRef, type PhotoRef, type PhotoRow } from "./photos";
import { photoVisible } from "./visibility";

/*
 * Club-wide content edited in /admin: settings, sponsors and magazine issues.
 * Read on every request (like the rest of the site), so edits show at once.
 */

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  await connection();
  try {
    const [row] = await query<{ value: Partial<SiteSettings> }>("SELECT value FROM site_settings WHERE key = 'site'");
    return mergeSettings(row?.value);
  } catch {
    // Database unreachable or not migrated yet: the site still renders with defaults.
    return mergeSettings(null);
  }
});

export type Partner = { id: number; name: string; logo: string; website: string | null };

export const getPartners = cache(async (): Promise<{ main: Partner | null; sponsors: Partner[]; international: Partner[] }> => {
  await connection();
  const rows = await query<{ id: number; name: string; logo_url: string; website: string | null; is_main_supporter: boolean; is_international: boolean | null }>(
    `SELECT id, name, logo_url, website, is_main_supporter, (to_jsonb(p)->>'is_international')::boolean AS is_international FROM partners p
     WHERE is_published ORDER BY sort_order, id`,
  );
  const toPartner = (r: (typeof rows)[number]): Partner => ({ id: r.id, name: r.name, logo: r.logo_url, website: r.website });
  const main = rows.find((r) => r.is_main_supporter);
  return {
    main: main ? toPartner(main) : null,
    sponsors: rows.filter((r) => !r.is_main_supporter && !r.is_international).map(toPartner),
    international: rows.filter((r) => !r.is_main_supporter && r.is_international).map(toPartner),
  };
});

export type MagazineIssue = { id: number; number: number; date: string | null; cover: string; pdfUrl: string | null; pages: string[] };

export const getMagazineIssues = cache(async (lang: Locale): Promise<MagazineIssue[]> => {
  await connection();
  const rows = await query<{ id: number; number: number; date_sq: string | null; date_en: string | null; cover_url: string; pdf_url: string | null; pages: string[] }>(
    `SELECT i.id, i.number, i.date_sq, i.date_en, i.cover_url, to_jsonb(i)->>'pdf_url' AS pdf_url,
       COALESCE((SELECT array_agg(p.image_url ORDER BY p.sort_order, p.id) FROM magazine_pages p WHERE p.issue_id = i.id), '{}') AS pages
     FROM magazine_issues i WHERE i.is_published AND i.cover_url <> '/images/demo/revista-cover.png' ORDER BY i.number DESC`,
  );
  return rows.map((r) => ({
    id: r.id,
    number: r.number,
    date: lang === "en" ? r.date_en : r.date_sq,
    cover: r.cover_url,
    pdfUrl: r.pdf_url,
    pages: r.pages,
  }));
});

// ------------------------------------------------------------ academy staff

export type AcademyStaffMember = {
  id: number;
  fullName: string;
  role: string | null;
  bio: string | null;
  photo: string | null;
  discipline: { slug: string; name: string } | null;
};

/** Published Academy staff (admin → Akademia → Stafi i Akademisë). */
export const getAcademyStaff = cache(async (lang: Locale, limit = 100): Promise<AcademyStaffMember[]> => {
  await connection();
  const rows = await query<Record<string, string | number | null>>(
    `SELECT s.id, s.full_name, s.role_sq, s.role_en, s.bio_sq, s.bio_en, s.photo_url,
            d.slug AS d_slug, d.name_sq AS d_name_sq, d.name_en AS d_name_en
     FROM academy_staff s LEFT JOIN disciplines d ON d.id = s.discipline_id AND d.is_published
     WHERE s.is_published ORDER BY s.sort_order, s.full_name, s.id LIMIT $1`,
    [limit],
  );
  return rows.map((r) => ({
    id: r.id as number,
    fullName: r.full_name as string,
    role: pick(r, "role", lang),
    bio: pick(r, "bio", lang),
    photo: (r.photo_url as string | null) || null,
    discipline: r.d_slug ? { slug: r.d_slug as string, name: pick(r, "d_name", lang)! } : null,
  }));
});

// ------------------------------------------------------------------ history

export type HistoryKind = "milestone" | "trophy" | "record" | "legend" | "archive";
export type HistoryEntry = {
  id: number;
  kind: HistoryKind;
  year: string | null;
  title: string;
  body: string | null;
  image: string | null;
};

/** Club history (admin → Historia e klubit), grouped by kind and in chronological order. */
export const getHistory = cache(async (lang: Locale): Promise<Record<HistoryKind, HistoryEntry[]>> => {
  await connection();
  const groups: Record<HistoryKind, HistoryEntry[]> = { milestone: [], trophy: [], record: [], legend: [], archive: [] };
  try {
    const rows = await query<Record<string, string | number | null>>(
      `SELECT id, kind, year_label, title_sq, title_en, body_sq, body_en, image_url FROM history_entries
       WHERE is_published ORDER BY sort_year NULLS LAST, sort_order, id`,
    );
    for (const r of rows) {
      const kind = r.kind as HistoryKind;
      groups[kind].push({
        id: r.id as number,
        kind,
        year: (r.year_label as string | null) || null,
        title: pick(r, "title", lang)!,
        body: pick(r, "body", lang),
        image: (r.image_url as string | null) || null,
      });
    }
  } catch {
    // Not migrated yet: the page keeps its introductory sections.
  }
  return groups;
});

// ------------------------------------------------------- projects (international)

export type Project = {
  slug: string;
  kind: "international" | "project";
  title: string;
  partner: string | null;
  country: string | null;
  period: string | null;
  summary: string | null;
  body: string | null;
  image: string | null;
  link: string | null;
};

/** Published international relations and projects (admin → Marrëdhëniet ndërkombëtare & projektet). */
export const getProjects = cache(async (lang: Locale): Promise<Project[]> => {
  await connection();
  try {
    const rows = await query<Record<string, string | number | null>>(
      `SELECT slug, kind, title_sq, title_en, partner, country, period_sq, period_en, summary_sq, summary_en,
              body_sq, body_en, image_url, link_url
       FROM projects WHERE is_published ORDER BY sort_order, id`,
    );
    return rows.map((r) => ({
      slug: r.slug as string,
      kind: r.kind as Project["kind"],
      title: pick(r, "title", lang)!,
      partner: (r.partner as string | null) || null,
      country: (r.country as string | null) || null,
      period: pick(r, "period", lang),
      summary: pick(r, "summary", lang),
      body: pick(r, "body", lang),
      image: (r.image_url as string | null) || null,
      link: (r.link_url as string | null) || null,
    }));
  } catch {
    return [];
  }
});

/**
 * A link typed in the admin: "/kalendari" becomes "/sq/kalendari" for the
 * visitor's language; full addresses (https://…) and "#…" stay as they are.
 */
export function localHref(lang: Locale, href: string | null | undefined): string | null {
  const value = href?.trim();
  if (!value) return null;
  if (/^(https?:|mailto:|tel:|#)/i.test(value)) return value;
  const path = value.startsWith("/") ? value : `/${value}`;
  return /^\/(sq|en)(\/|$|\?|#)/.test(path) ? path : `/${lang}${path === "/" ? "" : path}`;
}

export type HeroSlide = {
  id: number;
  title: string;
  subtitle: string | null;
  tagline: string | null;
  body: string | null;
  photo: PhotoRef | null;
  ctas: { label: string; href: string }[];
};

/** Home page slideshow (admin → Slideshow), in order. */
export const getHeroSlides = cache(async (lang: Locale): Promise<HeroSlide[]> => {
  await connection();
  try {
    const rows = await query<Record<string, unknown> & { photo: PhotoRow | null }>(
      `SELECT s.*,
         (SELECT json_build_object(${PHOTO_COLUMNS("ph").split(", ").map((c) => `'${c.split(".")[1]}', ${c}`).join(", ")})
          FROM photos ph WHERE ph.id = s.photo_id AND ${photoVisible("ph")}) AS photo
       FROM hero_slides s WHERE s.is_published ORDER BY s.sort_order, s.id`,
    );
    return rows.map((r) => ({
      id: r.id as number,
      title: pick(r, "title", lang)!,
      subtitle: pick(r, "subtitle", lang),
      tagline: pick(r, "tagline", lang),
      body: pick(r, "body", lang),
      photo: r.photo ? toPhotoRef(r.photo, lang) : null,
      ctas: [1, 2].flatMap((n) => {
        const label = pick(r, `cta${n}_label`, lang);
        const href = localHref(lang, r[`cta${n}_href`] as string | null);
        return label && href ? [{ label, href }] : [];
      }),
    }));
  } catch {
    return [];
  }
});

export type PromoPopup = {
  /** Changes when the pop-up is edited, so an edited campaign shows again. */
  key: string;
  title: string;
  body: string | null;
  image: string | null;
  /** "e shtunë, 20 dhjetor 2026 · 18:00", from the linked activity or the pop-up's own date. */
  when: string | null;
  startsAt: string | null;
  venue: string | null;
  cta: { label: string; href: string } | null;
};

/**
 * The pop-up to show now (admin → Pop-up promocional): published, inside its
 * start and end time, and, when linked to a calendar activity, only until that
 * activity starts (or while it is not cancelled/postponed/finished). The newest wins.
 */
export const getActivePopup = cache(async (lang: Locale): Promise<PromoPopup | null> => {
  await connection();
  try {
    const [r] = await query<Record<string, unknown>>(
      `SELECT p.*, coalesce(f.starts_at, p.event_at) AS at, coalesce(p.venue, f.venue) AS place,
              extract(epoch FROM p.updated_at)::bigint AS version
       FROM promo_popups p LEFT JOIN fixtures f ON f.id = p.fixture_id
       WHERE p.is_published
         AND (p.starts_at IS NULL OR p.starts_at <= now())
         AND (p.ends_at IS NULL OR p.ends_at > now())
         AND (f.id IS NULL OR f.status IN ('scheduled', 'live') AND f.starts_at > now() - interval '3 hours')
         AND (p.fixture_id IS NOT NULL OR p.event_at IS NULL OR p.event_at > now() - interval '3 hours')
       ORDER BY p.updated_at DESC LIMIT 1`,
    );
    if (!r) return null;
    const at = r.at as Date | null;
    const when = at
      ? new Intl.DateTimeFormat(lang === "sq" ? "sq-AL" : "en-GB", {
          timeZone: "Europe/Tirane", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
        }).format(at)
      : null;
    const label = pick(r, "cta_label", lang);
    const href = localHref(lang, r.cta_href as string | null) ?? (r.fixture_id ? `/${lang}/kalendari#aktiviteti-${r.fixture_id}` : null);
    return {
      key: `${r.id}-${r.version}`,
      title: pick(r, "title", lang)!,
      body: pick(r, "body", lang),
      image: (r.image_url as string | null) || null,
      when,
      startsAt: at ? at.toISOString() : null,
      venue: (r.place as string | null) || null,
      cta: href ? { label: label ?? (lang === "sq" ? "Mëso më shumë" : "Learn more"), href } : null,
    };
  } catch {
    return null;
  }
});
