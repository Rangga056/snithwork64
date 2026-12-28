'use client';

import { animate, svg, stagger } from 'animejs';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const SPOKE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const TREAD_ANGLES = Array.from({ length: 12 }, (_, index) => index * 30);

/**
 * Line-drawn wheel used as a loading mark. Strokes draw in once with
 * createDrawable, then the spoked rim and tread rotate slowly.
 * Reduced motion renders the complete static wheel.
 */
export function WheelLoader({
  size = 24,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!svg || typeof svg.createDrawable !== 'function' || typeof animate !== 'function') return;

    let drawAnim: ReturnType<typeof animate> | null = null;
    let spinAnim: ReturnType<typeof animate> | null = null;
    try {
      const drawables = svg.createDrawable(root.querySelectorAll<SVGElement>('[data-draw]'));
      drawAnim = animate(drawables, {
        draw: ['0 0', '0 1'],
        duration: 600,
        ease: 'inOut(3)',
        delay: stagger(16),
      });
      const spin = root.querySelector<SVGGElement>('[data-wheel-spin]');
      if (spin) {
        spinAnim = animate(spin, {
          rotate: 360,
          duration: 2400,
          ease: 'linear',
          loop: true,
          delay: 180,
        });
      }
    } catch {
      // Leave the static SVG intact if the animation cannot start.
    }

    return () => {
      drawAnim?.revert();
      spinAnim?.revert();
    };
  }, [reduced]);

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        data-draw
        d="M32 4A28 28 0 1 1 32 60A28 28 0 1 1 32 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
      />
      <g data-wheel-spin style={{ transformOrigin: '32px 32px' }}>
        {TREAD_ANGLES.map((angle) => (
          <line
            key={`tread-${angle}`}
            data-draw
            x1="32"
            y1="4"
            x2="32"
            y2="7.5"
            stroke="currentColor"
            strokeWidth="1.4"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
        <path
          data-draw
          d="M32 13.5A18.5 18.5 0 1 1 32 50.5A18.5 18.5 0 1 1 32 13.5"
          fill="none"
          stroke="var(--signal)"
          strokeWidth="2.25"
        />
        {SPOKE_ANGLES.map((angle) => (
          <line
            key={`spoke-${angle}`}
            data-draw
            x1="32"
            y1="27"
            x2="32"
            y2="14.5"
            stroke="currentColor"
            strokeWidth="1.8"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="5" fill="var(--signal)" />
        <circle cx="32" cy="32" r="1.8" fill="var(--carbon)" />
      </g>
    </svg>
  );
}
