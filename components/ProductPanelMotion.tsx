'use client';

import { createTimeline } from 'animejs';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Owns the right-hand product panel column and runs one staggered entrance
 * timeline over children marked with `data-enter="<ms>"`.
 */
export function ProductPanelMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof createTimeline !== 'function') return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-enter]'));
    if (items.length === 0) return;

    const showAll = () => {
      for (const item of items) {
        item.style.opacity = '1';
        item.style.transform = 'none';
      }
    };

    let timeline: ReturnType<typeof createTimeline> | null = null;
    try {
      timeline = createTimeline({ defaults: { ease: 'out(3)', duration: 420 } });
      for (const item of items) {
        const at = Number(item.dataset.enter) || 0;
        timeline.add(item, { opacity: [0, 1], y: [14, 0] }, at);
      }
    } catch {
      timeline?.revert();
      showAll();
    }

    return () => {
      timeline?.revert();
    };
  }, [reduced]);

  return (
    <div ref={ref} className="flex min-w-0 flex-col">
      {children}
    </div>
  );
}
