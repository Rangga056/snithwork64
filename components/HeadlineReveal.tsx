import type { CSSProperties } from 'react';

export function HeadlineReveal({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);

  return (
    <>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="word"
          style={{ '--word-index': index } as CSSProperties}
        >
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </>
  );
}
