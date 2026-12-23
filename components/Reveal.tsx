'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type RevealState = 'idle' | 'armed' | 'in';

/**
 * Content is visible by default (SSR, no-JS, reduced motion).
 * Only elements below the fold are armed to animate in once.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>('idle');
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setState('idle');
      return;
    }
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (alreadyVisible) return;

    setState('armed');

    if (typeof IntersectionObserver === 'undefined') {
      setState('idle');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('in');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  const stateClass =
    state === 'armed' ? 'reveal-armed' : state === 'in' ? 'reveal-in' : '';

  return (
    <div
      ref={ref}
      className={`reveal ${stateClass} ${className}`.trim()}
      style={{ '--reveal-delay': delay } as CSSProperties}
    >
      {children}
    </div>
  );
}
