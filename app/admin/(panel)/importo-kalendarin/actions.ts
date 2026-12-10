"use server";

import { requireStaff } from "@/lib/admin/session";
import { AdminError, opt, recordId, required, run } from "@/lib/admin/form";
import { parseCalendar } from "@/lib/admin/calendar-import";
import { transaction } from "@/lib/db/pool";

/** Adds every activity of a pasted federation calendar in one transaction (all or nothing). */
export async function importCalendar(form: FormData) {
  await requireStaff();
  await run("/admin/importo-kalendarin", async () => {
    const disciplineId = recordId(required(form, "discipline_id", "Disiplina"));
    if (!disciplineId) throw new AdminError("Zgjidhni disiplinën.");
    const kind = opt(form, "kind") === "event" ? "event" : "match";
    const competition = opt(form, "competition");
    const defaultVenue = opt(form, "venue");
    const defaultHome = opt(form, "is_home") !== "away";
    const { rows, errors } = parseCalendar(required(form, "rows", "Kalendari"));
    if (errors.length) throw new AdminError(`${errors.slice(0, 5).join(" ")}${errors.length > 5 ? ` (dhe ${errors.length - 5} gabime të tjera)` : ""}`);
    if (rows.length === 0) throw new AdminError("Ngjisni të paktën një rresht me aktivitete.");
    if (rows.length > 300) throw new AdminError("Mund të importoni deri në 300 aktivitete njëherësh.");

    await transaction(async (client) => {
      for (const row of rows) {
        await client.query(
          `INSERT INTO fixtures (discipline_id, opponent, event_name, is_home, starts_at, venue, competition, status)
           VALUES ($1, $2, $3, $4, $5::timestamp AT TIME ZONE 'Europe/Tirane', $6, $7, 'scheduled')`,
          [disciplineId, kind === "match" ? row.name : null, kind === "event" ? row.name : null,
            row.isHome ?? defaultHome, row.startsAt, row.venue ?? defaultVenue, competition],
        );
      }
    });
    return rows.length;
  }, () => "/admin/ndeshjet", "Kalendari u importua.");
}
