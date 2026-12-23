'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CATEGORIES, isCategorySlug } from '@/lib/categories';
import type { CategorySlug, Product } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

type Filter = CategorySlug | 'all';

const FILTERS: { slug: Filter; label: string }[] = [
  { slug: 'all', label: 'All' },
  ...CATEGORIES.map((category) => ({ slug: category.slug as Filter, label: category.label })),
];

function readCategoryFromUrl(): Filter {
  if (typeof window === 'undefined') return 'all';
  const value = new URLSearchParams(window.location.search).get('category');
  return isCategorySlug(value) ? value : 'all';
}

function LedgerNote({
  kicker,
  title,
  children,
  action,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div role="status" className="border-y border-white/10 bg-carbon-2">
      <div className="flex flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-12">
        <div>
          <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
            <span aria-hidden="true" className="slash-mark" />
            {kicker}
          </p>
          <p className="mt-3 font-display text-3xl font-semibold uppercase leading-none tracking-tight text-bone sm:text-4xl">
            {title}
          </p>
          <div className="mt-3 max-w-md text-sm leading-relaxed text-steel">{children}</div>
        </div>
        <div className="shrink-0">{action}</div>
      </div>
    </div>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  const [active, setActive] = useState<Filter>('all');

  useEffect(() => {
    const apply = () => setActive(readCategoryFromUrl());
    apply();
    window.addEventListener('popstate', apply);
    return () => window.removeEventListener('popstate', apply);
  }, []);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      all: products.length,
      part: 0,
      accessories: 0,
      decal: 0,
      figure: 0,
    };
    for (const product of products) result[product.category] += 1;
    return result;
  }, [products]);

  const visible = useMemo(
    () => (active === 'all' ? products : products.filter((product) => product.category === active)),
    [active, products],
  );

  const select = (next: Filter) => {
    setActive(next);
    const url = new URL(window.location.href);
    if (next === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', next);
    url.hash = 'products';
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  };

  if (products.length === 0) {
    return (
      <LedgerNote
        kicker="Stock note"
        title="The catalog is being stocked"
        action={
          <a href="#contact" className="btn btn-line">
            Go to contact
          </a>
        }
      >
        <p>
          Products are on the way. Message us on WhatsApp and we&apos;ll let you know what is
          available.
        </p>
      </LedgerNote>
    );
  }

  const allComingSoon = products.every((product) => product.status === 'coming_soon');

  return (
    <div>
      <div className="flex items-end justify-between gap-4 pb-2.5">
        <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-steel">
          <span aria-hidden="true" className="slash-mark" />
          Parts index
        </p>
        <p className="text-xs text-steel sm:text-sm" aria-live="polite">
          Showing {visible.length} of {products.length} products
        </p>
      </div>

      <div className="border-y border-white/12 bg-carbon-2">
        <div
          role="group"
          aria-label="Filter products by category"
          className="grid grid-cols-2 sm:flex sm:flex-wrap"
        >
          {FILTERS.map((filter, index) => {
            const selected = active === filter.slug;
            return (
              <button
                key={filter.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => select(filter.slug)}
                className={`relative inline-flex min-h-12 min-w-0 items-center justify-center gap-2.5 border-b border-r border-white/10 px-3 transition-colors last:col-span-2 last:border-b-0 last:border-r-0 sm:flex-1 sm:basis-auto sm:gap-3 sm:border-b-0 sm:px-4 sm:last:col-span-1 ${
                  selected
                    ? 'bg-signal text-carbon'
                    : 'text-steel hover:bg-carbon-3 hover:text-bone'
                }`}
              >
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center border px-1 font-body text-[0.65rem] font-bold leading-none tabular-nums ${
                    selected ? 'border-carbon/45' : 'border-white/20'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-base font-bold uppercase leading-none tracking-[0.05em] sm:text-lg">
                  {filter.label}
                </span>
                <span
                  className={`inline-flex h-5 min-w-6 items-center justify-center px-1 font-body text-[0.68rem] font-bold leading-none tabular-nums ${
                    selected ? 'bg-carbon text-bone' : 'bg-carbon text-steel'
                  }`}
                >
                  {counts[filter.slug]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {allComingSoon && (
        <div className="mt-6 flex items-stretch gap-4 border-y border-white/10 bg-carbon-2 py-4 pr-5">
          <span aria-hidden="true" className="w-[3px] shrink-0 -skew-x-12 bg-signal" />
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
              Stock note
            </p>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-steel">
              The catalog is being stocked. Every listing below is a placeholder for now: open one
              to ask us to notify you on WhatsApp when it is ready.
            </p>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="mt-8">
          <LedgerNote
            kicker="Bin empty"
            title="No products in this category yet"
            action={
              <button type="button" onClick={() => select('all')} className="btn btn-line">
                Show all products
              </button>
            }
          >
            <p>
              Nothing is listed under this category right now. Try another category or see the
              full catalog.
            </p>
          </LedgerNote>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product, index) => (
            <li key={product.slug} className="h-full">
              <Reveal className="h-full" delay={index % 4}>
                <ProductCard product={product} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
