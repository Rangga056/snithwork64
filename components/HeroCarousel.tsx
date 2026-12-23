'use client';

import { useEffect, useState, type CSSProperties, type FocusEvent, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { HeroSlide } from '@/lib/types';
import { PauseIcon, PlayIcon } from './icons';

const AUTOPLAY_MS = 6000;

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function HeroCarousel({
  slides,
  children,
}: {
  slides: HeroSlide[];
  children?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [focused, setFocused] = useState(false);
  const reduced = usePrefersReducedMotion();

  const count = slides.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;

  useEffect(() => {
    if (count < 2 || !playing || focused || reduced) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [count, playing, focused, reduced, safeIndex]);

  const goTo = (next: number) => setIndex(((next % count) + count) % count);

  const onBlurCapture = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  const current = slides[safeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured categories"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={onBlurCapture}
      className="relative isolate flex min-h-[600px] flex-col overflow-hidden sm:min-h-[680px] lg:min-h-[740px]"
    >
      {/* Full-bleed edge-to-edge slide layer */}
      {slides.map((slide, slideIndex) => {
        const active = slideIndex === safeIndex;
        return (
          <div
            key={`${slide.src}-${slideIndex}`}
            className={`hero-slide absolute inset-0 z-0 ${active ? 'is-active' : ''}`}
            aria-hidden={!active}
          >
            {/* Plain img keeps the first slide as the LCP element with high fetch priority. */}
            <img
              src={slide.src}
              alt={slide.alt}
              width={slide.width ?? 1600}
              height={slide.height ?? 1000}
              loading={slideIndex === 0 ? 'eager' : 'lazy'}
              fetchPriority={slideIndex === 0 ? 'high' : 'low'}
              decoding="async"
              className="hero-focal h-full w-full object-cover object-center"
              style={
                slide.focalPoint
                  ? ({
                      '--focal-x': `${(slide.focalPoint.x * 100).toFixed(1)}%`,
                      '--focal-y': `${(slide.focalPoint.y * 100).toFixed(1)}%`,
                    } as CSSProperties)
                  : undefined
              }
            />
          </div>
        );
      })}

      <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0 z-10" />

      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        {children}
      </div>

      {count > 1 && (
        <div className="relative z-20 border-t border-white/10 bg-carbon/85">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2 sm:flex-nowrap sm:px-8">
            <div
              key={safeIndex}
              className="slide-caption flex min-w-0 flex-1 items-baseline gap-3"
            >
              <span className="font-display text-xs font-bold tracking-[0.18em] text-signal">
                {pad(safeIndex + 1)}
              </span>
              <span className="truncate font-display text-2xl font-semibold uppercase leading-none tracking-[0.02em] text-bone">
                {current?.caption}
              </span>
              <span className="shrink-0 text-[11px] font-medium text-steel">
                / {pad(count)}
              </span>
            </div>

            <div className="flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-end">
              <div role="group" aria-label="Choose slide" className="flex items-center">
                {slides.map((slide, slideIndex) => {
                  const active = slideIndex === safeIndex;
                  return (
                    <button
                      key={`dot-${slideIndex}`}
                      type="button"
                      onClick={() => goTo(slideIndex)}
                      aria-label={`Show slide ${slideIndex + 1}: ${slide.caption}`}
                      aria-current={active ? 'true' : undefined}
                      className="flex h-11 w-11 items-center justify-center"
                    >
                      <span
                        aria-hidden="true"
                        className={`block h-1.5 w-6 -skew-x-12 transition-colors duration-200 ${
                          active ? 'bg-signal' : 'bg-white/25 hover:bg-white/50'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPlaying((value) => !value)}
                  aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                  aria-pressed={!playing}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-xs font-semibold text-steel transition-colors hover:text-bone"
                >
                  {playing ? <PauseIcon width={15} height={15} /> : <PlayIcon width={15} height={15} />}
                  <span className="hidden sm:inline">{playing ? 'Pause' : 'Play'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
