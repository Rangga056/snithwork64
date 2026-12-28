'use client';

import { useEffect, useState } from 'react';
import { formatIdr } from '@/lib/currency';

/**
 * Mobile-only sticky order bar. Appears once the main WhatsApp CTA has scrolled
 * off the top of the viewport, so the bar replaces it instead of duplicating it.
 */
export function ProductMobileCta({
  priceIdr,
  href,
  label,
}: {
  priceIdr: number | null;
  href: string;
  label: string;
}) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById('product-cta');
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!shown}
      inert={!shown ? true : undefined}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-carbon/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 transition-[transform,opacity] duration-300 ease-out md:hidden motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-display text-[10px] font-bold uppercase leading-none tracking-[0.18em] text-steel">
            Price
          </p>
          <p className="mt-1 truncate font-display text-base font-bold uppercase leading-none tracking-tight text-bone tabular-nums">
            {priceIdr != null ? formatIdr(priceIdr) : 'Price to be announced'}
          </p>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={shown ? undefined : -1}
          className="btn btn-signal shrink-0 whitespace-nowrap px-4 text-xs sm:text-sm"
        >
          {label}
        </a>
      </div>
    </div>
  );
}
