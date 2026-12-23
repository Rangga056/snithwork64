'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { ProductImage } from '@/lib/types';

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[5px] border border-white/10 bg-carbon-2">
        <span aria-hidden="true" className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-signal" />
        <p className="font-display text-base font-bold uppercase tracking-[0.18em] text-steel">
          Photo coming soon
        </p>
      </div>
    );
  }

  const current = Math.min(active, images.length - 1);
  const pad = String(images.length).length;
  const label = (value: number) => String(value).padStart(pad, '0');

  return (
    <div className="min-w-0">
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-1.5 -top-1.5 h-9 w-9 border-l-2 border-t-2 border-signal"
        />
        <div className="relative aspect-[4/3] overflow-hidden rounded-[5px] border border-white/10 bg-carbon-2">
          {images.map((image, index) => {
            const shown = index === current;
            return (
              <div
                key={`${image.src}-${index}`}
                className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${
                  shown ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!shown}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="object-cover"
                />
              </div>
            );
          })}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 inline-flex items-center gap-1.5 bg-carbon/90 px-2.5 py-1.5 font-display text-xs font-bold uppercase leading-none tracking-[0.14em] text-bone"
          >
            <span className="slash-mark h-2.5" />
            {label(current + 1)} / {label(images.length)}
          </span>
        </div>
      </div>

      {images.length > 1 && (
        <div role="group" aria-label={`${name} photos`} className="mt-4 flex flex-wrap gap-2">
          {images.map((image, index) => {
            const shown = index === current;
            return (
              <button
                key={`thumb-${image.src}-${index}`}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1} of ${images.length}: ${image.alt}`}
                aria-pressed={shown}
                className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-[4px] border bg-carbon-2 transition-colors sm:h-20 sm:w-24 ${
                  shown ? 'border-signal' : 'border-white/15 hover:border-steel'
                }`}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="96px"
                  className={`object-cover transition-[filter,opacity] duration-300 motion-reduce:transition-none ${
                    shown ? 'opacity-100' : 'opacity-70 grayscale hover:opacity-100 hover:grayscale-0'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 inline-flex h-5 min-w-6 items-center justify-center px-1.5 font-display text-[11px] font-bold leading-none tracking-[0.1em] ${
                    shown ? 'bg-signal text-carbon' : 'bg-carbon/90 text-bone'
                  }`}
                >
                  {label(index + 1)}
                </span>
                {shown && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-signal" />
                )}
              </button>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-xs text-steel" aria-live="polite">
        Photo {current + 1} of {images.length}
      </p>
    </div>
  );
}
