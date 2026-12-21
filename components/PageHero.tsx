import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { PageHeroPhoto } from "@/lib/data/heroes";
import { MediaImage } from "./MediaImage";

/**
 * The one page hero used on every inner page, following the home page hero:
 * a full-width club photo (chosen in /admin → Fotot kryesore) with the royal-blue
 * striped panel and the crest over it, the same condensed titles and buttons.
 * On phones the photo sits above the panel, as on the home page.
 */
export function PageHero({
  title,
  accentLine,
  eyebrow,
  crumbs,
  body,
  children,
  hero,
  aside,
  archive = false,
  script,
}: {
  /** One string, or several lines (one can be accented, as in "HISTORIA / BARDHEBLU"). */
  title: string | string[];
  accentLine?: number;
  eyebrow?: string;
  /** Breadcrumb links shown above the title. */
  crumbs?: { label: string; href?: string }[];
  body?: ReactNode;
  /** Actions, search forms or filters under the text. */
  children?: ReactNode;
  hero?: PageHeroPhoto | null;
  /** Shown beside the panel instead of a photo (e.g. the magazine cover). */
  aside?: ReactNode;
  /** Black-and-white archive look (History). */
  archive?: boolean;
  /** Handwritten accent over the photo ("Sot më mirë se dje"). */
  script?: string[];
}) {
  const lines = typeof title === "string" ? [title] : title;
  const photo = aside ? null : hero?.photo ?? null;

  const panel = (
    <div className="stripes relative -mx-6 bg-blue-500 px-6 pb-8 pt-14 text-white sm:mx-0 sm:px-10 lg:px-12 lg:pb-11 lg:pt-16">
      <Image
        src="/images/ks-tirana-crest.png"
        alt=""
        width={120}
        height={147}
        priority
        className="absolute -top-10 left-6 h-auto w-14 drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)] sm:left-10 sm:w-16 lg:-top-12 lg:left-12 lg:w-20"
      />
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-3 text-sm font-semibold text-white/80">
          <ol className="flex flex-wrap items-center gap-2">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? <Link href={c.href} className="hover:text-white hover:underline">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="eyebrow text-white/85">{eyebrow}</p>}
      <h1 className={`display text-[clamp(2.75rem,1.9rem+3.4vw,5rem)] [overflow-wrap:anywhere] ${eyebrow ? "mt-2" : ""}`}>
        {lines.map((line, i) => (
          <span key={i} className={`block ${i === accentLine ? "text-navy-900" : ""}`}>
            {line}
          </span>
        ))}
      </h1>
      {body && <div className="mt-4 max-w-xl text-base leading-relaxed text-white/90 lg:text-lg">{body}</div>}
      {children && <div className="mt-7">{children}</div>}
    </div>
  );

  return (
    <section className={`relative bg-navy-900 ${photo ? "" : "stripes"}`}>
      {photo && (
        <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[21/9] lg:absolute lg:inset-0 lg:aspect-auto">
          <MediaImage photo={photo} alt="" sizes="100vw" fill priority position={hero?.position} className={archive ? "archive" : "hero-media"} />
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-navy-950/45 via-navy-950/10 to-transparent lg:block" />
          {script && (
            <p aria-hidden className="script absolute bottom-8 right-[max(1.5rem,calc((100vw-1360px)/2+2.5rem))] hidden -rotate-[8deg] text-right text-5xl text-white drop-shadow-lg lg:block">
              {script.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </p>
          )}
        </div>
      )}
      <div
        className={`wrap relative ${
          aside
            ? "grid items-center gap-10 pb-10 pt-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:py-16"
            : photo
              ? "lg:flex lg:min-h-[30rem] lg:items-center lg:py-14"
              : "pb-10 pt-14 lg:pb-12 lg:pt-16"
        }`}
      >
        <div className={aside ? "" : photo ? "lg:w-[min(44rem,56%)]" : "max-w-4xl"}>{panel}</div>
        {aside && <div className="flex justify-center">{aside}</div>}
      </div>
    </section>
  );
}
