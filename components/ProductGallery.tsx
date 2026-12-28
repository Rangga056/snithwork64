'use client';

import Image from 'next/image';
import { ViewTransition } from 'react';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { ProductImage } from '@/lib/types';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExpandIcon } from './icons';

type DragState = {
  pointerId: number;
  startX: number;
  startScrollLeft: number;
  moved: boolean;
};

export function ProductGallery({
  images,
  name,
  slug,
}: {
  images: ProductImage[];
  name: string;
  slug: string;
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragMovedRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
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

  // Lock body scroll, focus the close button on open, and restore both on close/unmount.
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (images.length < 2) return;
        setActive((prev) => {
          const index = Math.min(prev, images.length - 1);
          const next = event.key === 'ArrowLeft' ? index - 1 : index + 1;
          return Math.max(0, Math.min(images.length - 1, next));
        });
        return;
      }
      if (event.key === 'Tab') {
        const root = dialogRef.current;
        if (!root) return;
        const focusable = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled])'));
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const focused = document.activeElement;
        if (event.shiftKey) {
          if (focused === first || !root.contains(focused)) {
            event.preventDefault();
            last.focus();
          }
        } else if (focused === last || !root.contains(focused)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, images.length]);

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
          <ViewTransition name={`product-photo-${slug}`} share="morph" default="none">
            <div className="absolute inset-0">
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
            </div>
          </ViewTransition>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 inline-flex items-center gap-1.5 bg-carbon/90 px-2.5 py-1.5 font-display text-xs font-bold uppercase leading-none tracking-[0.14em] text-bone"
          >
            <span className="slash-mark h-2.5" />
            {label(current + 1)} / {label(images.length)}
          </span>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open full-size photo"
            className="absolute right-3 top-3 z-10 inline-flex h-11 min-w-11 items-center justify-center gap-2 border border-white/15 bg-carbon/85 px-3 font-display text-xs font-bold uppercase tracking-[0.14em] text-bone transition-colors hover:border-signal hover:text-signal motion-reduce:transition-none"
          >
            <ExpandIcon width={16} height={16} />
            <span className="hidden sm:inline">Full size</span>
          </button>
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

      {open &&
        typeof document !== 'undefined' &&
        (() => {
          const image = images[current];
          const imageWidth = image.width ?? 1200;
          const imageHeight = image.height ?? 900;
          const aspect = imageWidth / imageHeight;
          const dialogStyle: CSSProperties = {
            width: `min(${imageWidth}px, max(240px, calc((90vh - 8.25rem) * ${aspect})), calc(100vw - 2rem))`,
          };

          return createPortal(
            <div
              role="presentation"
              className="fixed inset-0 z-[100] flex items-center justify-center bg-carbon/80 p-4 sm:p-6"
              onClick={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label={`${name} photo ${current + 1} of ${images.length}, full size`}
                style={dialogStyle}
                className="flex max-h-[90vh] flex-col overflow-hidden border border-white/20 bg-carbon-2"
              >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-3 py-2 sm:px-4">
                  <p className="min-w-0 truncate font-display text-xs font-bold uppercase tracking-[0.16em] text-bone">
                    {name}
                  </p>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close full-size photo"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 bg-carbon/85 text-bone transition-colors hover:border-signal hover:text-signal motion-reduce:transition-none"
                  >
                    <CloseIcon width={18} height={18} />
                  </button>
                </div>

                <div
                  className="relative w-full shrink-0 bg-carbon"
                  style={{ aspectRatio: `${imageWidth} / ${imageHeight}` }}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>

              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 px-3 py-2 sm:gap-3 sm:px-4">
                {images.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setActive(Math.max(0, current - 1))}
                    disabled={current === 0}
                    aria-label="Previous photo"
                    className={arrowClass}
                  >
                    <ChevronLeftIcon width={18} height={18} />
                  </button>
                ) : (
                  <span aria-hidden="true" className="h-11 w-11 shrink-0" />
                )}

                <div className="min-w-0 flex-1 text-center">
                  <p
                    className="font-display text-xs font-bold uppercase tracking-[0.16em] text-bone"
                    aria-live="polite"
                  >
                    Photo {current + 1} of {images.length}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-steel">{images[current].alt}</p>
                </div>

                {images.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setActive(Math.min(images.length - 1, current + 1))}
                    disabled={current === images.length - 1}
                    aria-label="Next photo"
                    className={arrowClass}
                  >
                    <ChevronRightIcon width={18} height={18} />
                  </button>
                ) : (
                  <span aria-hidden="true" className="h-11 w-11 shrink-0" />
                )}
              </div>
            </div>
          </div>,
          document.body,
        );
        })()}
    </div>
  );
}
