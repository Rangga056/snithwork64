import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type { PortableTextBlock as PtBlock } from '@portabletext/types';
import type { PortableTextBlock } from '@/lib/types';

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="mt-4 text-base leading-relaxed text-steel">{children}</p>
    ),
    h2: ({ children }) => (
      <h2 className="mt-9 font-display text-3xl font-bold uppercase leading-none tracking-tight text-bone">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-7 font-display text-2xl font-bold uppercase leading-none tracking-tight text-bone">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-6 border-l-2 border-signal bg-carbon-2 px-4 py-3 text-base italic leading-relaxed text-bone">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-steel marker:text-signal">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-base leading-relaxed text-steel marker:text-signal">
        {children}
      </ol>
    ),
  },
  listItem: ({ children }) => <li className="pl-1">{children}</li>,
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-bone">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ value, children }) => {
      const href = typeof value?.href === 'string' ? value.href : '';
      if (!href) return <>{children}</>;
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="text-bone underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-signal"
        >
          {children}
        </a>
      );
    },
  },
};

export function GuideBody({ body }: { body: PortableTextBlock[] }) {
  return <PortableText value={body as unknown as PtBlock[]} components={components} />;
}
