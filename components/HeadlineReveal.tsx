'use client';

import { animate, splitText, stagger } from 'animejs';
import { stegaClean } from '@sanity/client/stega';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * SSR renders the plain headline. CSS hides it only while scripting is enabled
 * and motion is allowed; the effect then splits it into words and staggers them in.
 */
export function HeadlineReveal({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => {
      el.style.opacity = '1';
    };
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show();
      return;
    }
    if (typeof splitText !== 'function' || typeof animate !== 'function') {
      show();
      return;
    }
    // Stega-encoded preview strings must stay intact for VisualEditing overlays.
    if (stegaClean(text) !== text) {
      show();
      return;
    }

    let split: ReturnType<typeof splitText> | null = null;
    let animation: ReturnType<typeof animate> | null = null;
    try {
      split = splitText(el, { words: true, chars: false, accessible: true });
      show();
      animation = animate(split.words, {
        y: ['100%', '0%'],
        opacity: [0, 1],
        duration: 600,
        ease: 'out(3)',
        delay: stagger(70),
      });
    } catch {
      show();
    }

    return () => {
      animation?.revert();
      split?.revert();
      el.style.opacity = '';
      if (el.textContent !== text) el.textContent = text;
    };
  }, [text, reduced]);

  return (
    <span ref={ref} className="hero-headline">
      {text}
    </span>
  );
}
