'use client';

import type { CSSProperties } from 'react';

// Eight identical copies and a one-copy shift (-12.5%): keeps the loop seamless
// with no blank tail even on ultrawide screens.
const COPIES = 8;

export function Marquee({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  const duration = Math.min(58, Math.max(26, items.join(' ').length * 0.4));

  return (
    <section
      aria-label="snithwork64 ticker"
      className="marquee-band relative z-30 overflow-hidden border-b-2 border-carbon bg-signal text-carbon"
    >
      <div className="marquee">
        <div
          className="marquee-track"
          style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
        >
          {Array.from({ length: COPIES }, (_, group) => (
            <div
              key={group}
              className={`marquee-group ${group > 0 ? 'marquee-dupe' : ''}`}
              aria-hidden={group > 0 ? true : undefined}
            >
              {items.map((item, index) => (
                <span
                  key={`${group}-${index}`}
                  className="flex shrink-0 items-center whitespace-nowrap py-2 font-display text-[1.3rem] font-bold uppercase leading-none tracking-[0.06em] text-carbon sm:text-[1.45rem]"
                >
                  {item}
                  <span
                    aria-hidden="true"
                    className="mx-5 inline-block h-4 w-2.5 shrink-0 -skew-x-12 bg-carbon sm:mx-7"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
