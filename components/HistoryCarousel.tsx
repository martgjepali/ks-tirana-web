"use client";

import { useEffect, useState } from "react";
import type { PhotoRef } from "@/lib/data/photos";
import { MediaImage } from "./MediaImage";

/** An archive photo uploaded in admin → Historia e klubit (a plain image URL). */
export type ArchiveSlide = { src: string; alt: string; year?: string | null };
export type HistorySlide = { kind: "photo"; photo: PhotoRef } | { kind: "archive"; image: ArchiveSlide };

const INTERVAL = 5500;

/**
 * Home "White and Blue History" photo: slides crossfade on their own.
 * Pauses while hovered or focused; with reduced motion it stays on one photo
 * and only changes when a dot is chosen.
 */
export function HistoryCarousel({ slides, label }: { slides: HistorySlide[]; label: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
        {slides.map((slide, i) => (
          <div
            key={i}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            {slide.kind === "photo" ? (
              <MediaImage photo={slide.photo} sizes="(min-width: 1024px) 45vw, 100vw" fill className="archive" priority={i === 0} />
            ) : (
              <div className="archive absolute inset-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- uploaded archive image, already resized at upload */}
                <img src={slide.image.src} alt={slide.image.alt} loading={i === 0 ? "eager" : "lazy"} className="h-full w-full object-cover" />
              </div>
            )}
            {slide.kind === "archive" && (
              <p className="absolute bottom-0 left-0 z-10 max-w-[85%] bg-navy-950/85 px-4 py-2 text-white">
                {slide.image.year && <span className="font-display text-xl font-extrabold">{slide.image.year} · </span>}
                <span className="text-sm font-semibold">{slide.image.alt}</span>
              </p>
            )}
          </div>
        ))}
        <div className="pointer-events-none absolute inset-0 bg-blue-600/25 mix-blend-multiply" />
      </div>
      {slides.length > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1} / ${slides.length}`}
              aria-current={i === index ? "true" : undefined}
              className="grid h-6 w-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-5 bg-blue-500" : "w-1.5 bg-ink/30"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
