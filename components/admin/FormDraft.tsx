"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const PREFIX = "admin-draft:";
type Draft = Record<string, string | boolean>;

/**
 * Keeps what staff typed when a save fails. Admin saves redirect back with
 * ?gabim=… and a fresh, empty form; this remembers the form's values in the
 * browser (sessionStorage) on submit and puts them back after an error.
 * A successful save (?ok=…) forgets the draft. Files cannot be restored by a
 * browser, so file inputs are skipped.
 *
 * Place it anywhere inside the <form>.
 */
export function FormDraft() {
  const marker = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const params = useSearchParams();
  const error = params.get("gabim");
  const ok = params.get("ok");
  const key = PREFIX + pathname;

  // Remember the values on every submit attempt.
  useEffect(() => {
    const form = marker.current?.closest("form");
    if (!form) return;
    const save = () => {
      const draft: Draft = {};
      for (const el of Array.from(form.elements)) {
        if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) continue;
        if (!el.name || el.name.startsWith("$") || (el instanceof HTMLInputElement && ["file", "hidden", "submit", "button"].includes(el.type))) continue;
        draft[el.name] = el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio") ? el.checked : el.value;
      }
      try {
        sessionStorage.setItem(key, JSON.stringify(draft));
      } catch {}
    };
    form.addEventListener("submit", save);
    return () => form.removeEventListener("submit", save);
  }, [key]);

  // After an error, put the values back; after a successful save, forget them.
  useEffect(() => {
    if (ok) {
      try {
        sessionStorage.removeItem(key);
      } catch {}
      return;
    }
    if (!error) return;
    let draft: Draft | null = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(key) ?? "null");
    } catch {}
    const form = marker.current?.closest("form");
    if (!draft || !form) return;
    // After the form action, React resets the form; restore once that has happened.
    const restore = () => {
      for (const [name, value] of Object.entries(draft!)) {
        const el = form.elements.namedItem(name);
        if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) el.checked = value === true;
        else if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) el.value = String(value);
      }
    };
    const timer = window.setTimeout(restore, 50);
    return () => window.clearTimeout(timer);
  }, [error, ok, key]);

  return <span ref={marker} hidden />;
}
