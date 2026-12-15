"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { PhotoRef } from "@/lib/data/photos";
import { MediaImage } from "./MediaImage";
import { Icon } from "./Icons";

export type Slide = {
  id: number | string;
  title: string;
  subtitle: string | null;
  tagline: string | null;
  body: string | null;
  photo: PhotoRef | null;
  ctas: { label: string; href: string }[];
};

const INTERVAL = 7000;

/**
 * Home hero from the client's reference ("WE ARE TIRONA / HOME OF CHAMPIONS"):
 * a panoramic photo across the full width, with a royal-blue striped panel and
 * the crest over it. Slides (admin → Slideshow) crossfade on their own; arrows,
 * the counter and the dots move manually. Autoplay pauses on hover, on focus,
 * with the pause button, while the tab is hidden, and never runs with reduced motion.
 * On phones the panel sits under the photo.
 */
export function HeroSlideshow({
  slides,
  labels,
}: {
  slides: Slide[];
  labels: { name: string; previous: string; next: string; pause: string; play: string; slide: string };
}) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = slides.length;
  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || hovered || stopped || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") go(1);
    }, INTERVAL);
    return () => clearInterval(timer);
  }, [count, hovered, stopped, go]);

  if (count === 0) return null;

  return (
    <section
      className="relative bg-navy-900"
      aria-roledescription="carousel"
      aria-label={labels.name}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHovered(false); }}
    >
      {/* Photos: one layer per slide, crossfading. */}
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            {slide.photo && (
              <MediaImage photo={slide.photo} alt="" sizes="100vw" fill priority={i === 0} position="center 30%" className="hero-media" />
            )}
          </div>
        ))}
        {/* Keeps the panel readable over bright photos on large screens. */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-navy-950/45 via-navy-950/10 to-transparent lg:block" />
        {count > 1 && (
          <div className="absolute bottom-3 right-3 z-10 flex items-center bg-navy-950/95 text-white lg:bottom-8 lg:right-[max(1.5rem,calc((100vw-1360px)/2+2.5rem))]">
            <button type="button" aria-label={labels.previous} onClick={() => go(-1)} className="grid h-12 w-12 place-items-center hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white lg:h-14 lg:w-14">
              <Icon name="arrowLeft" className="h-5 w-5" />
            </button>
            <span className="min-w-14 text-center font-display text-xl font-extrabold tabular-nums" aria-live={stopped || hovered ? "polite" : "off"}>
              {index + 1} / {count}
            </span>
            <button type="button" aria-label={labels.next} onClick={() => go(1)} className="grid h-12 w-12 place-items-center hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white lg:h-14 lg:w-14">
              <Icon name="arrowRight" className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label={stopped ? labels.play : labels.pause}
              aria-pressed={stopped}
              onClick={() => setStopped((s) => !s)}
              className="grid h-12 w-10 place-items-center border-l border-white/15 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white lg:h-14 lg:w-12"
            >
              {stopped ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M7 5v14l12-7z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
              )}
            </button>
          </div>
        )}
        {count > 1 && (
          <div className="absolute bottom-9 left-1/2 z-10 hidden -translate-x-1/2 gap-1 lg:flex">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={labels.slide.replace("{n}", String(i + 1))}
                aria-current={i === index ? "true" : undefined}
                className="grid h-8 w-8 place-items-center"
              >
                <span className={`block h-1.5 transition-all duration-300 ${i === index ? "w-7 bg-white" : "w-3 bg-white/55"}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="wrap relative lg:flex lg:min-h-[min(46rem,calc(100svh-6.25rem))] lg:items-center lg:py-20">
        {/* The panel: every slide's text in the same grid cell, so its height never jumps. */}
        <div className="stripes relative -mx-6 bg-blue-500 px-6 pb-8 pt-16 text-white sm:mx-0 sm:px-10 lg:w-[min(46rem,58%)] lg:px-14 lg:pb-12 lg:pt-24">
          <Image
            src="/images/ks-tirana-crest.png"
            alt=""
            width={180}
            height={221}
            priority
            className="absolute -top-14 left-6 h-auto w-20 drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)] sm:left-10 sm:w-24 lg:-top-20 lg:left-14 lg:w-36"
          />
          <div className="grid">
            {slides.map((slide, i) => (
              <div
                key={slide.id}
                aria-hidden={i !== index}
                inert={i !== index}
                className={`[grid-area:1/1] transition-opacity duration-700 motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
              >
                {i === 0 ? <h1 className="display text-[clamp(3rem,1.6rem+5.6vw,6.75rem)]">{slide.title}</h1> : <p className="display text-[clamp(3rem,1.6rem+5.6vw,6.75rem)]">{slide.title}</p>}
                {slide.subtitle && <p className="display mt-3 text-[clamp(1.6rem,1.2rem+1.4vw,2.6rem)]">{slide.subtitle}</p>}
                {slide.tagline && <p className="mt-6 text-lg font-bold lg:text-xl">{slide.tagline}</p>}
                {slide.body && <p className="mt-3 max-w-xl text-base text-white/90 lg:text-lg">{slide.body}</p>}
                {slide.ctas.length > 0 && (
                  <div className="mt-8 flex flex-wrap gap-3">
                    {slide.ctas.map((cta, c) => {
                      const external = /^https?:/.test(cta.href);
                      return (
                        <Link
                          key={cta.href + c}
                          href={cta.href}
                          {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                          className={`btn ${c === 0 ? "btn-white" : "btn-outline-light"} min-h-14 px-7`}
                        >
                          {cta.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
}
