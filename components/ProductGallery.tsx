'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { ProductImage } from '@/lib/types';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

type DragState = {
  pointerId: number;
  startX: number;
  startScrollLeft: number;
  moved: boolean;
};

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragMovedRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const reduced = usePrefersReducedMotion();

  const current = images.length > 0 ? Math.min(active, images.length - 1) : 0;
  const pad = String(images.length).length;
  const label = (value: number) => String(value).padStart(pad, '0');

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const thumb = rail.querySelector<HTMLElement>(`[data-thumb-index="${current}"]`);
    if (!thumb) return;
    const left = thumb.offsetLeft - (rail.clientWidth - thumb.clientWidth) / 2;
    rail.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' });
  }, [current, reduced]);

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border border-white/12 bg-carbon-2">
        <span aria-hidden="true" className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-signal" />
        <p className="font-display text-base font-bold uppercase tracking-[0.18em] text-steel">
          Photo coming soon
        </p>
      </div>
    );
  }

  const arrowClass =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 bg-carbon-2 text-bone transition-colors hover:border-signal hover:text-signal disabled:cursor-not-allowed disabled:border-white/5 disabled:text-steel/40 disabled:hover:border-white/5 disabled:hover:text-steel/40';

  // Mouse/pen drag scrolling; touch devices use native horizontal panning.
  // Pointer capture starts only after the drag threshold so normal clicks
  // still land on the thumbnail buttons.
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || event.pointerType === 'touch' || event.button !== 0) return;
    dragMovedRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: rail.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(delta) > 3) {
      drag.moved = true;
      dragMovedRef.current = true;
      try {
        rail.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic or already-released pointers cannot be captured; scrolling still works.
      }
      setDragging(true);
    }
    if (drag.moved) {
      event.preventDefault();
      rail.scrollLeft = drag.startScrollLeft - delta;
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (rail?.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    dragRef.current = null;
    setDragging(false);
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 0);
  };

  return (
    <div className="min-w-0">
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-1.5 -top-1.5 h-9 w-9 border-l-2 border-t-2 border-signal"
        />
        <div className="relative aspect-[4/3] overflow-hidden border border-white/12 bg-carbon-2">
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
        <div role="group" aria-label={`${name} photos`} className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActive(Math.max(0, current - 1))}
            disabled={current === 0}
            aria-label="Previous photo"
            className={arrowClass}
          >
            <ChevronLeftIcon width={18} height={18} />
          </button>

          <div
            ref={railRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDragStart={(event) => event.preventDefault()}
            style={{ scrollSnapType: dragging ? 'none' : undefined }}
            className={`rail flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto ${
              dragging ? 'cursor-grabbing select-none' : 'cursor-grab'
            }`}
          >
            {images.map((image, index) => {
              const shown = index === current;
              return (
                <button
                  key={`thumb-${image.src}-${index}`}
                  type="button"
                  data-thumb-index={index}
                  onClick={() => {
                    if (dragMovedRef.current) return;
                    setActive(index);
                  }}
                  aria-label={`Show photo ${index + 1} of ${images.length}: ${image.alt}`}
                  aria-pressed={shown}
                  className={`relative h-16 w-20 shrink-0 snap-start overflow-hidden border bg-carbon-2 transition-colors sm:h-20 sm:w-24 ${
                    shown ? 'border-signal' : 'border-white/15 hover:border-steel'
                  }`}
                >
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="96px"
                    className={`object-cover transition-[filter,opacity] duration-300 motion-reduce:transition-none ${
                      shown
                        ? 'opacity-100'
                        : 'opacity-70 grayscale hover:opacity-100 hover:grayscale-0'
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

          <button
            type="button"
            onClick={() => setActive(Math.min(images.length - 1, current + 1))}
            disabled={current === images.length - 1}
            aria-label="Next photo"
            className={arrowClass}
          >
            <ChevronRightIcon width={18} height={18} />
          </button>
        </div>
      )}

      <p className="mt-3 text-xs text-steel" aria-live="polite">
        Photo {current + 1} of {images.length}
      </p>
    </div>
  );
}
