"use server";

import { createHash, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { query, transaction } from "@/lib/db/pool";
import { getSiteSettings } from "@/lib/data/club";
import { clubInbox, sendMail } from "@/lib/mail";

/*
 * Public form submissions (Academy application, contact message, ticket booking).
 * Stored in the database and shown in /admin → Aplikimet / Mesazhet / Rezervimet;
 * when SMTP is configured (lib/mail.ts) the club is also notified by email. Spam protection: a hidden
 * "website" field bots fill in, and at most 5 submissions per IP per hour
 * (the IP is stored only as a salted hash).
 */

export type FormState = { status: "idle" | "done" | "error"; message?: "invalid" | "limit" | "server" };

const LIMIT_PER_HOUR = 5;

async function allowed(form: string): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.BETTER_AUTH_SECRET ?? "ks-tirana";
  const ipHash = createHash("sha256").update(`${salt}:${ip}`).digest("hex");
  return transaction(async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`forms:${form}:${ipHash}`]);
    await client.query("DELETE FROM form_submissions_log WHERE created_at < now() - interval '1 day'");
    const { rows: [row] } = await client.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM form_submissions_log WHERE form = $1 AND ip_hash = $2 AND created_at > now() - interval '1 hour'`,
      [form, ipHash],
    );
    if (row.n >= LIMIT_PER_HOUR) return false;
    await client.query("INSERT INTO form_submissions_log (form, ip_hash) VALUES ($1, $2)", [form, ipHash]);
    return true;
  });
}

const text = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);
const locale = z.enum(["sq", "en"]).catch("sq");

const Application = z.object({
  child_name: text(120),
  birth_date: z.iso.date(),
  program: text(120),
  experience: optional(500),
  parent_name: text(120),
  phone: text(40),
  email: z.string().trim().email().max(160),
  guardian: z.literal("on"),
  locale,
});

export async function submitApplication(_: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("website")) return { status: "done" }; // honeypot: pretend success
  const parsed = Application.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: "invalid" };
  const d = parsed.data;
  const birthYear = Number(d.birth_date.slice(0, 4));
  if (birthYear < 1990 || new Date(d.birth_date).getTime() > Date.now()) return { status: "error", message: "invalid" };
  try {
    if (!(await allowed("academy"))) return { status: "error", message: "limit" };
    const [application] = await query(
      `INSERT INTO academy_applications (program_id, discipline_id, child_name, birth_year, parent_name, phone, email, notes, locale)
       SELECT a.id, a.discipline_id, $2, $3, $4, $5, $6, $7, $8
       FROM academy_programs a JOIN disciplines d ON d.id = a.discipline_id
       WHERE a.slug = $1 AND a.is_published AND d.is_published
       RETURNING id`,
      [d.program, d.child_name, birthYear, d.parent_name, d.phone, d.email, [`Datëlindja: ${d.birth_date}`, "Aplikanti madhor ose kujdestari ligjor u konfirmua.", d.experience].filter(Boolean).join("\n"), d.locale],
    );
    if (!application) return { status: "error", message: "invalid" };
    after(async () => {
      const { contact } = await getSiteSettings();
      await sendMail({
        to: clubInbox(contact.academyEmail || contact.email),
        replyTo: d.email,
        subject: `Aplikim i ri në Akademi: ${d.child_name}`,
        text: [
          `Fëmija: ${d.child_name} (datëlindja ${d.birth_date})`, `Programi: ${d.program}`,
          `Prindi/kujdestari: ${d.parent_name}`, `Telefoni: ${d.phone}`, `Email: ${d.email}`,
          d.experience ? `\nPërvoja: ${d.experience}` : "", "\nShikojeni në panelin e administrimit → Aplikimet.",
        ].filter(Boolean).join("\n"),
      });
    });
    return { status: "done" };
  } catch (error) {
    console.error(error);
    return { status: "error", message: "server" };
  }
}

const Message = z.object({
  name: text(120),
  email: z.string().trim().email().max(160),
  subject: optional(200),
  message: text(5000),
  locale,
});

export async function submitMessage(_: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("website")) return { status: "done" };
  const parsed = Message.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: "invalid" };
  const d = parsed.data;
  try {
    if (!(await allowed("contact"))) return { status: "error", message: "limit" };
    await query(
      "INSERT INTO contact_messages (name, email, subject, message, locale) VALUES ($1, $2, $3, $4, $5)",
      [d.name, d.email, d.subject, d.message, d.locale],
    );
    // The email goes out after the response, so the visitor never waits for the mail server.
    after(async () => {
      const { contact } = await getSiteSettings();
      await sendMail({
        to: clubInbox(contact.email),
        replyTo: d.email,
        subject: `Mesazh nga faqja: ${d.subject ?? d.name}`,
        text: `${d.message}\n\n— ${d.name} <${d.email}>\n(Përgjigjuni këtij emaili për t'i shkruar dërguesit.)`,
      });
    });
    return { status: "done" };
  } catch (error) {
    console.error(error);
    return { status: "error", message: "server" };
  }
}

// ---------------------------------------------------------------- tickets

export type BookingState =
  | { status: "idle" }
  | { status: "done"; code: string; quantity: number }
  | { status: "error"; message: "invalid" | "limit" | "server" | "closed" | "soldout" | "toomany"; remaining?: number };

const Booking = z.object({
  fixture: z.coerce.number().int().positive(),
  name: text(120),
  email: z.string().trim().email().max(160),
  phone: text(40),
  quantity: z.coerce.number().int().min(1).max(20),
  privacy: z.literal("on"),
  locale,
});

/** "KST-7K4P9Q": short, unambiguous (no 0/O, 1/I), read out at the entrance. */
function bookingCode() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  return `KST-${Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;
}

/**
 * Reserves tickets for an activity whose booking is switched on in the admin.
 * The activity row is locked while seats are counted, so two visitors can never
 * take the last seats at the same time.
 */
export async function bookTickets(_: BookingState, formData: FormData): Promise<BookingState> {
  if (formData.get("website")) return { status: "done", code: bookingCode(), quantity: 1 };
  const parsed = Booking.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: "invalid" };
  const d = parsed.data;
  try {
    if (!(await allowed("tickets"))) return { status: "error", message: "limit" };
    const result = await transaction(async (client): Promise<BookingState & { event?: Record<string, unknown> }> => {
      const { rows: [f] } = await client.query(
        `SELECT f.*, d.name_sq AS d_name_sq, d.name_en AS d_name_en,
           (SELECT coalesce(sum(b.quantity), 0)::int FROM ticket_bookings b WHERE b.fixture_id = f.id AND b.status <> 'cancelled') AS booked
         FROM fixtures f JOIN disciplines d ON d.id = f.discipline_id
         WHERE f.id = $1 AND d.is_published FOR UPDATE OF f`,
        [d.fixture],
      );
      if (!f || !f.tickets_enabled || f.ticket_url || f.status !== "scheduled" || f.starts_at <= new Date()) {
        return { status: "error", message: "closed" };
      }
      if (d.quantity > f.ticket_max_per_booking) return { status: "error", message: "toomany", remaining: f.ticket_max_per_booking };
      const remaining = f.ticket_capacity == null ? Infinity : f.ticket_capacity - f.booked;
      if (remaining <= 0) return { status: "error", message: "soldout" };
      if (d.quantity > remaining) return { status: "error", message: "soldout", remaining };
      for (let attempt = 0; ; attempt++) {
        const code = bookingCode();
        const { rowCount } = await client.query(
          `INSERT INTO ticket_bookings (fixture_id, code, name, email, phone, quantity, locale)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (code) DO NOTHING`,
          [f.id, code, d.name, d.email, d.phone, d.quantity, d.locale],
        );
        if (rowCount) return { status: "done", code, quantity: d.quantity, event: f };
        if (attempt > 4) throw new Error("Could not generate a unique booking code");
      }
    });
    if (result.status !== "done" || !result.event) return result;
    const f = result.event;
    const sq = d.locale === "sq";
    const title = (f.event_name as string | null) ?? (f.is_home ? `KS Tirana – ${f.opponent}` : `${f.opponent} – KS Tirana`);
    const when = new Intl.DateTimeFormat(sq ? "sq-AL" : "en-GB", {
      timeZone: "Europe/Tirane", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).format(f.starts_at as Date);
    after(async () => {
      const { contact } = await getSiteSettings();
      const details = [title, when, (f.venue as string | null) ?? ""].filter(Boolean).join("\n");
      await Promise.all([
        sendMail({
          to: d.email,
          replyTo: contact.email,
          subject: sq ? `Rezervimi juaj ${result.code} · KS Tirana` : `Your booking ${result.code} · KS Tirana`,
          text: sq
            ? `Përshëndetje ${d.name},\n\nRezervimi juaj u konfirmua.\n\nKodi: ${result.code}\nBileta: ${d.quantity}\n\n${details}\n\nTregoni këtë kod në hyrje. Për ndryshime, shkruani në ${contact.email}.\n\nKS Tirana`
            : `Hello ${d.name},\n\nYour booking is confirmed.\n\nCode: ${result.code}\nTickets: ${d.quantity}\n\n${details}\n\nShow this code at the entrance. For changes, write to ${contact.email}.\n\nKS Tirana`,
        }),
        sendMail({
          to: clubInbox(contact.email),
          replyTo: d.email,
          subject: `Rezervim bilete ${result.code}: ${d.quantity} × ${title}`,
          text: `${d.name}\n${d.email}\n${d.phone}\nBileta: ${d.quantity}\n\n${details}\n\nShikojeni në panelin e administrimit → Rezervimet.`,
        }),
      ]);
    });
    return { status: "done", code: result.code, quantity: result.quantity };
  } catch (error) {
    console.error(error);
    return { status: "error", message: "server" };
  }
}
