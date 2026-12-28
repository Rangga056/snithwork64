'use client';

import { animate } from 'animejs';
import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { formatIdr, formatUsdApprox } from '@/lib/currency';

/**
 * Shows the final price in SSR/no-JS and counts up once when scrolled into view.
 * Reduced-motion visitors always see the final price.
 */
export function PriceCountUp({
  priceIdr,
  usdRate,
  delay = 0,
}: {
  priceIdr: number;
  usdRate: number | null;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(priceIdr);

  useEffect(() => {
    setValue(priceIdr);
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof animate !== 'function') return;
    const node = ref.current;
    if (!node) return;

    let animation: ReturnType<typeof animate> | null = null;
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      const counter = { value: 0 };
      setValue(0);
      animation = animate(counter, {
        value: priceIdr,
        delay,
        duration: 700,
        ease: 'out(3)',
        onUpdate: () => {
          if (!cancelled) setValue(Math.round(counter.value));
        },
        onComplete: () => {
          if (!cancelled) setValue(priceIdr);
        },
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      start();
      return () => {
        cancelled = true;
        animation?.revert();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
      animation?.revert();
    };
  }, [priceIdr, delay, reduced]);

  return (
    <div ref={ref} className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
      <p className="break-words font-display text-4xl font-bold leading-none tracking-tight text-bone tabular-nums sm:text-5xl">
        {formatIdr(value)}
      </p>
      {usdRate != null && (
        <p className="font-display text-2xl font-semibold leading-none text-steel tabular-nums sm:text-3xl">
          {formatUsdApprox(value, { rate: usdRate, updatedAt: null })}
        </p>
      )}
    </div>
  );
}
