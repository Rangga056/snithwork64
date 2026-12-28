'use client';

import { animate, scrambleText } from 'animejs';
import { stegaClean } from '@sanity/client/stega';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * SSR renders the real product name. On mount the heading scrambles once and
 * settles back to the exact name; reduced-motion visitors never see the effect.
 */
export function ProductTitleScramble({
  name,
  className,
  delay = 0,
}: {
  name: string;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = name;
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof scrambleText !== 'function' || typeof animate !== 'function') return;
    // Do not scramble stega-encoded preview strings; overlays need the intact text.
    if (stegaClean(name) !== name) return;

    let animation: ReturnType<typeof animate> | null = null;
    try {
      animation = animate(el, {
        innerHTML: scrambleText({
          text: escapeHtml(name),
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
          duration: 700,
          ease: 'outExpo',
          revealRate: 0.5,
          settleDuration: 250,
        }),
        delay,
        onComplete: () => {
          el.textContent = name;
        },
      });
    } catch {
      el.textContent = name;
    }

    return () => {
      animation?.revert();
      el.textContent = name;
    };
  }, [name, delay, reduced]);

  return (
    <h1 ref={ref} className={className}>
      {name}
    </h1>
  );
}
