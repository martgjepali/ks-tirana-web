"use client";

import { useState } from "react";
import type { PhotoRef } from "@/lib/data/photos";
import { MediaImage } from "./MediaImage";
import { Icon } from "./Icons";

export function HeroGallery({ photos, labels }: { photos: PhotoRef[]; labels: { name: string; previous: string; next: string } }) {
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  if (!photo) return null;
  return (
    <div className="relative min-h-64 overflow-hidden bg-navy-950 lg:min-h-[27rem]" role="group" aria-label={labels.name}>
      <MediaImage key={photo.id} photo={photo} sizes="(min-width: 1024px) 43vw, 100vw" priority={index === 0} fill position="center 30%" />
      {photos.length > 1 && <div className="absolute right-4 bottom-4 flex items-center gap-1 bg-navy-950/95 p-1 text-white">
        <button type="button" aria-label={labels.previous} onClick={() => setIndex((i) => (i + photos.length - 1) % photos.length)} className="grid h-11 w-11 place-items-center hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">
          <Icon name="arrowLeft" className="h-5 w-5" />
        </button>
        <span className="min-w-10 text-center text-sm tabular-nums" aria-live="polite">{index + 1} / {photos.length}</span>
        <button type="button" aria-label={labels.next} onClick={() => setIndex((i) => (i + 1) % photos.length)} className="grid h-11 w-11 place-items-center hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">
          <Icon name="arrowRight" className="h-5 w-5" />
        </button>
      </div>}
    </div>
  );
}
