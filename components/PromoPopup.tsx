"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { PromoPopup as Popup } from "@/lib/data/club";
import { Icon } from "./Icons";

const STORAGE = "ks-promo-dismissed";

/**
 * Home page promotional pop-up (admin → Pop-up promocional). Opens shortly after
 * the page loads, unless the visitor already closed this campaign during this
 * visit (sessionStorage). Closes with the × button, Escape or a click outside.
 */
export function PromoPopup({ popup, labels }: { popup: Popup; labels: { close: string; label: string } }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(STORAGE) === popup.key; } catch {}
    if (seen) return;
    const timer = setTimeout(() => dialog.current?.showModal(), 1200);
    return () => clearTimeout(timer);
  }, [popup.key]);

  const remember = () => {
    try { sessionStorage.setItem(STORAGE, popup.key); } catch {}
  };
  const close = () => dialog.current?.close();
  const external = popup.cta && /^https?:/.test(popup.cta.href);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="promo-title"
      onClose={remember}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      className="promo m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-transparent p-0 text-white backdrop:bg-navy-950/70 backdrop:backdrop-blur-[2px]"
    >
      <div className={`stripes relative grid bg-blue-500 ${popup.image ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" : ""}`}>
        <button
          type="button"
          onClick={close}
          aria-label={labels.close}
          className="absolute right-2 top-2 z-10 grid h-12 w-12 place-items-center bg-navy-950/85 text-white transition hover:bg-navy-950 focus-visible:outline-2 focus-visible:outline-white"
        >
          <Icon name="close" className="h-6 w-6" />
        </button>
        {popup.image && (
          <div className="bg-navy-950">
            {/* eslint-disable-next-line @next/next/no-img-element -- poster uploaded in admin, already resized */}
            <img src={popup.image} alt="" className="max-h-[45dvh] w-full object-contain md:h-full md:max-h-[80dvh]" />
          </div>
        )}
        <div className="flex flex-col justify-center p-7 pt-14 sm:p-10">
          <p className="font-display text-lg font-extrabold uppercase tracking-[0.12em] text-white/80">{labels.label}</p>
          <h2 id="promo-title" className="display mt-2 text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)]">{popup.title}</h2>
          {popup.body && <p className="mt-4 whitespace-pre-line text-base text-white/90 sm:text-lg">{popup.body}</p>}
          {(popup.when || popup.venue) && (
            <ul className="mt-5 space-y-2 border-t border-white/25 pt-5">
              {popup.when && (
                <li className="flex items-center gap-2.5 font-display text-xl font-extrabold uppercase">
                  <Icon name="calendar" className="h-5 w-5 shrink-0" />
                  <time dateTime={popup.startsAt ?? undefined}>{popup.when}</time>
                </li>
              )}
              {popup.venue && (
                <li className="flex items-center gap-2.5 text-white/90">
                  <Icon name="pin" className="h-5 w-5 shrink-0" />
                  {popup.venue}
                </li>
              )}
            </ul>
          )}
          {popup.cta && (
            <Link
              href={popup.cta.href}
              onClick={() => { remember(); close(); }}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              className="btn btn-white mt-7 w-fit min-h-14 px-8"
            >
              {popup.cta.label}
              <Icon name="arrowRight" className="h-5 w-5" />
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}
