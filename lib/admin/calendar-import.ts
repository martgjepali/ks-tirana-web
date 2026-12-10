/**
 * Parses a calendar pasted from a federation's official schedule, one activity per line:
 *
 *   data; ora; kundërshtari ose emri i garës; vendi; shtëpi/jashtë
 *
 * Columns may be separated by ";", "|" or a tab (rows copied from Excel or a PDF table).
 * Only the first three are required. Dates: 20.12.2026, 20/12/2026 or 2026-12-20;
 * times: 18:00 or 18.00. Lines that are empty or start with "#" are ignored.
 */
export type ImportedRow = {
  line: number;
  startsAt: string; // "2026-12-20T18:00", Tirana wall-clock time
  name: string;
  venue: string | null;
  isHome: boolean | null;
};

const HOME = /^(sht[eë]pi|n[eë] sht[eë]pi|home|h|vendas)$/i;
const AWAY = /^(jasht[eë]|transfert[eë]|away|a|mysafir)$/i;

function parseDate(value: string): string | null {
  const v = value.trim();
  let y: number, m: number, d: number;
  let match = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else {
    match = v.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);
    if (!match) return null;
    [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
    if (y < 100) y += 2000;
  }
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseTime(value: string): string | null {
  const match = value.trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!match) return null;
  const [h, min] = [Number(match[1]), Number(match[2])];
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function parseCalendar(text: string): { rows: ImportedRow[]; errors: string[] } {
  const rows: ImportedRow[] = [];
  const errors: string[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim() || raw.trim().startsWith("#")) return;
    const cols = raw.split(/\t|;|\|/).map((c) => c.trim());
    if (cols.length < 3) {
      errors.push(`Rreshti ${line}: duhen të paktën data, ora dhe kundërshtari/gara.`);
      return;
    }
    const [dateText, timeText, name, venue, place] = cols;
    const date = parseDate(dateText);
    const time = parseTime(timeText);
    if (!date) errors.push(`Rreshti ${line}: data "${dateText}" nuk lexohet (p.sh. 20.12.2026).`);
    if (!time) errors.push(`Rreshti ${line}: ora "${timeText}" nuk lexohet (p.sh. 18:00).`);
    if (!name) errors.push(`Rreshti ${line}: mungon kundërshtari ose emri i garës.`);
    let isHome: boolean | null = null;
    if (place) {
      if (HOME.test(place)) isHome = true;
      else if (AWAY.test(place)) isHome = false;
      else errors.push(`Rreshti ${line}: shkruani "shtëpi" ose "jashtë" në kolonën e fundit.`);
    }
    if (date && time && name) rows.push({ line, startsAt: `${date}T${time}`, name: name.slice(0, 200), venue: venue ? venue.slice(0, 200) : null, isHome });
  });
  return { rows, errors };
}
