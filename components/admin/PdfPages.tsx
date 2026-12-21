"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";

/** Long edge of each page image: sharp on a large screen, still a few hundred KB as JPG. */
const PAGE_EDGE = 2000;

/**
 * Magazine from a PDF: the browser renders every PDF page to a JPG and uploads
 * them one by one as the flipbook pages (each request stays small, so a 40 MB
 * PDF works on any host). Optionally replaces the pages the issue already has.
 */
export function PdfPages({
  upload,
  clear,
  hasPages,
}: {
  upload: (form: FormData) => Promise<{ error?: string }>;
  clear: () => Promise<{ error?: string }>;
  hasPages: boolean;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [replace, setReplace] = useState(true);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File) {
    setError(null);
    try {
      setProgress("Duke lexuar PDF-në…");
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      const pdf = await task.promise;
      if (hasPages && replace) {
        const cleared = await clear();
        if (cleared.error) throw new Error(cleared.error);
      }
      for (let n = 1; n <= pdf.numPages; n++) {
        setProgress(`Faqja ${n} nga ${pdf.numPages}…`);
        const page = await pdf.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: PAGE_EDGE / Math.max(base.width, base.height) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
        page.cleanup();
        if (!blob) throw new Error(`Faqja ${n} nuk u përpunua.`);
        const form = new FormData();
        form.set("file", new File([blob], `faqja-${String(n).padStart(3, "0")}.jpg`, { type: "image/jpeg" }));
        const result = await upload(form).catch(() => ({ error: "Ngarkimi dështoi." }));
        if (result.error) throw new Error(`Faqja ${n}: ${result.error}`);
      }
      await task.destroy();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "PDF-ja nuk u lexua. Provoni një skedar tjetër.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
      router.refresh();
    }
  }

  return (
    <div className="space-y-3">
      <label className="admin-upload-trigger btn btn-primary cursor-pointer !py-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-500">
        <Icon name="book" className="h-5 w-5 shrink-0" />
        <span aria-live="polite">{progress ?? "Krijo faqet nga PDF-ja"}</span>
        <input
          ref={input}
          type="file"
          accept="application/pdf"
          aria-label="Krijo faqet nga PDF-ja"
          className="sr-only"
          disabled={!!progress}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
      </label>
      {hasPages && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} className="h-4 w-4 accent-[#0057d8]" disabled={!!progress} />
          Zëvendëso faqet ekzistuese
        </label>
      )}
      {progress && <p className="text-sm text-ink/65">Mos e mbyllni faqen derisa të përfundojë.</p>}
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}
