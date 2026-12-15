"use client";

import { useActionState } from "react";
import Link from "next/link";
import { bookTickets, type BookingState } from "@/app/actions/forms";
import type { Dictionary } from "@/app/[lang]/dictionaries";

/** Ticket booking form (calendar → "Rezervo biletën"). Saved to admin → Rezervimet. */
export function BookingForm({ dict, lang, fixtureId, max }: { dict: Dictionary; lang: string; fixtureId: number; max: number }) {
  const b = dict.events.booking;
  const [state, action, pending] = useActionState<BookingState, FormData>(bookTickets, { status: "idle" });

  if (state.status === "done") {
    return (
      <div role="status" className="stripes bg-blue-500 p-8 text-white">
        <p className="display text-4xl">{b.doneTitle}</p>
        <p className="mt-4 text-lg">{b.doneBody.replace("{n}", String(state.quantity))}</p>
        <p className="mt-3 inline-block bg-white px-5 py-3 font-display text-4xl font-extrabold tracking-[0.12em] text-navy-900 select-all">{state.code}</p>
        <p className="mt-5 text-white/90">{b.doneNote}</p>
        <Link href={`/${lang}/kalendari`} className="btn btn-white mt-7">{b.back}</Link>
      </div>
    );
  }

  const error = state.status === "error"
    ? (state.message === "soldout" && state.remaining ? b.remainingNow.replace("{n}", String(state.remaining))
      : b.errors[state.message].replace("{n}", String(state.remaining ?? max)))
    : null;
  const label = "text-sm font-bold text-strong";
  return (
    <form action={action} className="relative grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <input type="hidden" name="locale" value={lang} />
      <input type="hidden" name="fixture" value={fixtureId} />
      {error && <p role="alert" className="border-l-4 border-red-600 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 sm:col-span-2">{error}</p>}
      <label className="block sm:col-span-2">
        <span className={label}>{b.name} *</span>
        <input name="name" required type="text" autoComplete="name" maxLength={120} className="field mt-1.5" />
      </label>
      <label className="block">
        <span className={label}>{b.email} *</span>
        <input name="email" required type="email" autoComplete="email" maxLength={160} className="field mt-1.5" />
      </label>
      <label className="block">
        <span className={label}>{b.phone} *</span>
        <input name="phone" required type="tel" autoComplete="tel" maxLength={40} className="field mt-1.5" />
      </label>
      <label className="block">
        <span className={label}>{b.quantity} *</span>
        <select name="quantity" defaultValue="1" className="field mt-1.5">
          {Array.from({ length: max }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </select>
        <span className="mt-1 block text-xs text-ink/60">{b.max.replace("{n}", String(max))}</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-ink/80 sm:col-span-2">
        <input type="checkbox" name="privacy" required className="mt-0.5 h-5 w-5 shrink-0 accent-blue-500" />
        <span>{b.privacy} <Link href={`/${lang}/privatesia`} className="font-semibold text-blue-600 underline">{b.privacyLink}</Link></span>
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary min-w-64">{pending ? b.sending : b.submit}</button>
      </div>
    </form>
  );
}
