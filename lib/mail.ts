import "server-only";
import nodemailer from "nodemailer";

/*
 * Outgoing email over SMTP (any provider: the club's own kstirana.al mailbox,
 * Resend, Brevo, Gmail Workspace…). Configured only through the environment:
 *
 *   SMTP_HOST, SMTP_PORT (587 or 465), SMTP_USER, SMTP_PASSWORD
 *   SMTP_FROM   "KS Tirana <no-reply@kstirana.al>"
 *   CLUB_INBOX  optional: one address that receives every form, overriding the
 *               addresses set in admin → Cilësimet
 *
 * Without SMTP_HOST nothing is sent: forms still save to the database and staff
 * see them in the admin panel. A failed send never fails the visitor's form.
 */

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 587);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    });
  }
  return transport;
}

export type Mail = { to: string; subject: string; text: string; replyTo?: string };

/** Sends one plain-text email. Returns whether it was handed to the SMTP server. */
export async function sendMail(mail: Mail): Promise<boolean> {
  if (!mailConfigured() || !mail.to) return false;
  try {
    await getTransport().sendMail({ from: process.env.SMTP_FROM, ...mail });
    return true;
  } catch (error) {
    console.error("[mail] send failed:", error instanceof Error ? error.message : error);
    return false;
  }
}

/** Where a form's notification goes: CLUB_INBOX if set, else the address from the admin settings. */
export function clubInbox(fallback: string) {
  return process.env.CLUB_INBOX?.trim() || fallback;
}
