import type { CSSProperties } from 'react';

// Deterministic pseudo-random flakes so server and client markup match.
const FLAKES = Array.from({ length: 26 }, (_, i) => {
  const r = (seed: number) => {
    const value = Math.sin((i + 1) * seed) * 10000;
    return value - Math.floor(value);
  };
  return {
    left: r(12.9898) * 100,
    size: 1.8 + r(78.233) * 3.2,
    duration: 9 + r(37.719) * 10,
    delay: r(43.758) * 22,
    drift: (r(93.989) * 2 - 1) * 90,
    opacity: 0.28 + r(12.345) * 0.42,
  };
});

/**
 * Seasonal low-density snowfall. Purely decorative, CSS-only (transform and
 * opacity), sits above page sections but below the sticky header and never
 * captures pointer events. Hidden under prefers-reduced-motion.
 */
export function Snowfall() {
  return (
    <div aria-hidden="true" className="snowfall">
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          style={
            {
              '--x': `${flake.left.toFixed(2)}%`,
              '--s': `${flake.size.toFixed(1)}px`,
              '--d': `${flake.duration.toFixed(1)}s`,
              '--delay': `${flake.delay.toFixed(1)}s`,
              '--drift': `${flake.drift.toFixed(0)}px`,
              '--o': flake.opacity.toFixed(2),
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
