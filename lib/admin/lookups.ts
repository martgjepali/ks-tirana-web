import "server-only";
import { query } from "@/lib/db/pool";
import { getStorage } from "@/lib/storage";

/** Lists used by admin forms. Admin sees everything, published or not. */

export async function disciplineOptions() {
  const rows = await query<{ id: number; name_sq: string }>("SELECT id, name_sq FROM disciplines ORDER BY sort_order, name_sq");
  return rows.map((r) => ({ value: r.id, label: r.name_sq }));
}

export const thumbOf = (storageKey: string, size: "sm" | "md" = "sm") => getStorage().url(`${storageKey}/${size}.webp`);

/** Current photo for a picker: id + thumbnail, or null. */
export async function photoThumb(id: string | null | undefined) {
  if (!id) return null;
  const [row] = await query<{ storage_key: string }>("SELECT storage_key FROM photos WHERE id = $1", [id]);
  return row ? { id, thumb: thumbOf(row.storage_key) } : null;
}

export const NEWS_CATEGORIES = [
  { value: "lajm", label: "Lajm (sportet)" },
  { value: "akademia", label: "Akademia" },
  { value: "intervista", label: "Intervistë" },
  { value: "klubi", label: "Klubi" },
  { value: "komuniteti", label: "Komuniteti" },
  { value: "nderkombetare", label: "Marrëdhënie dhe projekte ndërkombëtare" },
];

export const PRODUCT_CATEGORIES = [
  { value: "fanella", label: "Fanella" },
  { value: "stervitje", label: "Stërvitje" },
  { value: "aksesore", label: "Aksesorë" },
];

export const ROLES = [
  { value: "athlete", label: "Sportist/e" },
  { value: "head_coach", label: "Trajner" },
  { value: "assistant_coach", label: "Zëvendëstrajner / staf" },
];

export const FIXTURE_STATUSES = [
  { value: "scheduled", label: "E planifikuar" },
  { value: "live", label: "Live" },
  { value: "finished", label: "E përfunduar" },
  { value: "postponed", label: "E shtyrë" },
  { value: "cancelled", label: "E anuluar" },
];

export const HISTORY_KINDS = [
  { value: "milestone", label: "Ngjarje në kronologji" },
  { value: "trophy", label: "Trofe / tituj" },
  { value: "record", label: "Rekord" },
  { value: "legend", label: "Legjendë" },
  { value: "archive", label: "Foto arkivore" },
];

export const PROJECT_KINDS = [
  { value: "international", label: "Marrëdhënie ndërkombëtare" },
  { value: "project", label: "Projekt" },
];

export const ENTRY_KINDS = [
  { value: "free", label: "Hyrje e lirë" },
  { value: "paid", label: "Me biletë" },
];

export const BOOKING_STATUSES = [
  { value: "confirmed", label: "E konfirmuar" },
  { value: "used", label: "E përdorur" },
  { value: "cancelled", label: "E anuluar" },
];

/** Activities a pop-up can be linked to: upcoming first, then the latest past ones. */
export async function fixtureOptions(current?: number | null) {
  const rows = await query<{ id: number; label: string }>(
    `SELECT f.id, concat(to_char(f.starts_at AT TIME ZONE 'Europe/Tirane', 'DD.MM.YYYY HH24:MI'), ' · ', d.name_sq, ' · ',
              coalesce(f.event_name, CASE WHEN f.is_home THEN 'KS Tirana – ' || f.opponent ELSE f.opponent || ' – KS Tirana' END)) AS label
     FROM fixtures f JOIN disciplines d ON d.id = f.discipline_id
     WHERE f.starts_at > now() - interval '1 day' OR f.id = $1
     ORDER BY f.starts_at LIMIT 300`,
    [current ?? null],
  );
  return rows.map((r) => ({ value: r.id, label: r.label }));
}
