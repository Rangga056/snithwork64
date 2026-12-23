import type { CSSProperties } from 'react';

type SnowDepth = 'far' | 'mid' | 'near';
type SnowShape = 'dot' | 'star' | 'diamond';

// Deterministic pseudo-random flakes so server and client markup match.
// Three depth layers keep the fall feeling deep while staying low density.
const FLAKES = Array.from({ length: 30 }, (_, i) => {
  const r = (seed: number) => {
    const value = Math.sin((i + 1) * seed) * 10000;
    return value - Math.floor(value);
  };
  const depth: SnowDepth = i < 16 ? 'far' : i < 26 ? 'mid' : 'near';

  let size: number;
  let duration: number;
  let opacity: number;
  let drift: number;
  let sway: number;
  let swayDuration: number;
  if (depth === 'far') {
    size = 1.4 + r(78.233) * 1.2;
    duration = 16 + r(37.719) * 7;
    opacity = 0.22 + r(12.345) * 0.2;
    drift = (r(93.989) * 2 - 1) * 34;
    sway = 4 + r(54.12) * 4;
    swayDuration = 2.8 + r(63.77) * 1.6;
  } else if (depth === 'mid') {
    size = 2.8 + r(78.233) * 1.8;
    duration = 11 + r(37.719) * 5.5;
    opacity = 0.42 + r(12.345) * 0.24;
    drift = (r(93.989) * 2 - 1) * 60;
    sway = 7 + r(54.12) * 5;
    swayDuration = 2.6 + r(63.77) * 1.8;
  } else {
    size = 6 + r(78.233) * 3;
    duration = 8 + r(37.719) * 4;
    opacity = 0.12 + r(12.345) * 0.1;
    drift = (r(93.989) * 2 - 1) * 94;
    sway = 11 + r(54.12) * 7;
    swayDuration = 3.4 + r(63.77) * 2;
  }

  const shapeSeed = r(29.31);
  const shape: SnowShape =
    depth === 'mid' ? (shapeSeed > 0.62 ? 'star' : shapeSeed > 0.4 ? 'diamond' : 'dot') : 'dot';

  return {
    depth,
    shape,
    left: r(12.9898) * 100,
    size,
    duration,
    delay: r(43.758) * 28,
    drift,
    opacity,
    sway,
    swayDuration,
    swayDelay: r(71.43) * 5,
  };
});

/**
 * Seasonal low-density snowfall. Decorative, CSS-only (transform and opacity),
 * sits above page content and below the sticky header, and never captures
 * pointer events. Hidden under prefers-reduced-motion.
 */
export function Snowfall() {
  return (
    <div aria-hidden="true" className="snowfall">
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          data-depth={flake.depth}
          data-shape={flake.shape}
          style={
            {
              '--x': `${flake.left.toFixed(2)}%`,
              '--s': `${flake.size.toFixed(1)}px`,
              '--d': `${flake.duration.toFixed(1)}s`,
              '--delay': `${flake.delay.toFixed(1)}s`,
              '--drift': `${flake.drift.toFixed(0)}px`,
              '--o': flake.opacity.toFixed(2),
              '--sway': `${flake.sway.toFixed(1)}px`,
              '--sway-d': `${flake.swayDuration.toFixed(1)}s`,
              '--sway-delay': `${flake.swayDelay.toFixed(1)}s`,
            } as CSSProperties
          }
        >
          <span className="snowflake-core" />
        </span>
      ))}
    </div>
  );
}
