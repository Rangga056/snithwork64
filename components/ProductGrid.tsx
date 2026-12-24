'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  CATALOG_SORTS,
  CATALOG_STATUS_FILTERS,
  DEFAULT_CATALOG_SORT,
  catalogQueryString,
  getCatalogPage,
  getPageItems,
  isCatalogSort,
  isCatalogStatusFilter,
  normalizePriceRange,
  parseCatalogQuery,
  type CatalogCategory,
  type CatalogQuery,
} from '@/lib/catalog';
import { CATEGORIES } from '@/lib/categories';
import type { Product } from '@/lib/types';
import { ChevronDownIcon } from './icons';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

const FILTERS: { slug: CatalogCategory; label: string }[] = [
  { slug: 'all', label: 'All' },
  ...CATEGORIES.map((category) => ({ slug: category.slug as CatalogCategory, label: category.label })),
];

const DEFAULT_QUERY: CatalogQuery = {
  category: 'all',
  status: 'all',
  minPrice: null,
  maxPrice: null,
  sort: DEFAULT_CATALOG_SORT,
  page: 1,
};

const CONTROL_CLASS =
  'h-11 min-h-11 w-full appearance-none border border-white/15 bg-carbon-2 pl-3 pr-10 font-body text-sm font-medium text-bone transition-colors hover:border-white/40 focus-visible:border-signal sm:w-auto';
const INPUT_CLASS =
  'h-11 min-h-11 w-full min-w-0 border border-white/15 bg-carbon-2 px-3 font-body text-sm font-medium text-bone transition-colors hover:border-white/40 focus-visible:border-signal';
const LABEL_CLASS = 'font-display text-xs font-bold uppercase tracking-[0.16em] text-steel';
const SMALL_LABEL_CLASS =
  'font-display text-[0.65rem] font-bold uppercase tracking-[0.16em] text-steel';
const BUTTON_CLASS =
  'inline-flex min-h-11 shrink-0 items-center justify-center border border-white/15 bg-carbon-2 px-4 font-display text-sm font-bold uppercase tracking-[0.12em] text-bone transition-colors hover:border-signal hover:text-signal focus-visible:border-signal';

function parsePriceInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
}

function SelectShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full sm:w-auto">
      {children}
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-steel" />
    </div>
  );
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
  const [query, setQuery] = useState<CatalogQuery>(DEFAULT_QUERY);
  const [priceDraft, setPriceDraft] = useState({ min: '', max: '' });

  useEffect(() => {
    const apply = () => setQuery(parseCatalogQuery(window.location.search));
    apply();
    window.addEventListener('popstate', apply);
    return () => window.removeEventListener('popstate', apply);
  }, []);

  useEffect(() => {
    setPriceDraft({
      min: query.minPrice == null ? '' : String(query.minPrice),
      max: query.maxPrice == null ? '' : String(query.maxPrice),
    });
  }, [query.minPrice, query.maxPrice]);

  const counts = useMemo(() => {
    const result: Record<CatalogCategory, number> = {
      all: products.length,
      part: 0,
      accessories: 0,
      decal: 0,
      figure: 0,
    };
    for (const product of products) result[product.category] += 1;
    return result;
  }, [products]);

  const page = useMemo(() => getCatalogPage(products, query), [products, query]);

  const update = (patch: Partial<CatalogQuery>, scrollToGrid = false) => {
    const raw: CatalogQuery = {
      category: patch.category ?? query.category,
      status: patch.status ?? query.status,
      minPrice: patch.minPrice !== undefined ? patch.minPrice : query.minPrice,
      maxPrice: patch.maxPrice !== undefined ? patch.maxPrice : query.maxPrice,
      sort: patch.sort ?? query.sort,
      page: patch.page ?? 1,
    };
    const range = normalizePriceRange(raw.minPrice, raw.maxPrice);
    const candidate: CatalogQuery = { ...raw, ...range };
    const clampedPage = getCatalogPage(products, candidate).page;
    const next: CatalogQuery = { ...candidate, page: clampedPage };

    setQuery(next);
    const search = catalogQueryString(next);
    window.history.pushState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}#products`);

    if (scrollToGrid) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.requestAnimationFrame(() => {
        document.getElementById('products')?.scrollIntoView({
          behavior: smooth ? 'smooth' : 'auto',
          block: 'start',
        });
      });
    }
  };

  const resetFilters = () => {
    setPriceDraft({ min: '', max: '' });
    setQuery(DEFAULT_QUERY);
    window.history.pushState(null, '', `${window.location.pathname}#products`);
  };

  const applyPrice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    update({
      minPrice: parsePriceInput(priceDraft.min),
      maxPrice: parsePriceInput(priceDraft.max),
      page: 1,
    });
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
  const hasActiveFilters =
    query.category !== 'all' ||
    query.status !== 'all' ||
    query.minPrice != null ||
    query.maxPrice != null ||
    query.sort !== DEFAULT_CATALOG_SORT;
  const rangeText =
    page.totalItems === 0
      ? 'Showing 0 of 0 products'
      : `Showing ${page.startIndex + 1}-${page.endIndex} of ${page.totalItems} products`;

  return (
    <div>
      <div className="flex flex-col gap-3 pb-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-steel">
            <span aria-hidden="true" className="slash-mark" />
            Parts index
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-xs text-steel sm:text-sm" aria-live="polite">
              {rangeText}
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={resetFilters} className={BUTTON_CLASS}>
                Reset filters
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-wrap sm:items-end sm:gap-x-4">
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor="catalog-status" className={LABEL_CLASS}>
              Availability
            </label>
            <SelectShell>
              <select
                id="catalog-status"
                value={query.status}
                onChange={(event) => {
                  const value = event.target.value;
                  if (isCatalogStatusFilter(value)) update({ status: value, page: 1 });
                }}
                className={CONTROL_CLASS}
              >
                {CATALOG_STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value} className="bg-carbon text-bone">
                    {option.label}
                  </option>
                ))}
              </select>
            </SelectShell>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor="catalog-sort" className={LABEL_CLASS}>
              Sort
            </label>
            <SelectShell>
              <select
                id="catalog-sort"
                value={query.sort}
                onChange={(event) => {
                  const value = event.target.value;
                  if (isCatalogSort(value)) update({ sort: value, page: 1 });
                }}
                className={CONTROL_CLASS}
              >
                {CATALOG_SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value} className="bg-carbon text-bone">
                    {sort.label}
                  </option>
                ))}
              </select>
            </SelectShell>
          </div>

          <form
            onSubmit={applyPrice}
            noValidate
            className="col-span-2 flex min-w-0 flex-col gap-1 sm:col-span-1"
          >
            <p id="catalog-price-label" className={LABEL_CLASS}>
              Price (IDR)
            </p>
            <div
              role="group"
              aria-labelledby="catalog-price-label"
              className="flex items-end gap-2"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:w-32 sm:flex-none">
                <label htmlFor="catalog-price-min" className={SMALL_LABEL_CLASS}>
                  Min
                </label>
                <input
                  id="catalog-price-min"
                  type="number"
                  min="0"
                  step="1000"
                  inputMode="numeric"
                  placeholder="Any"
                  value={priceDraft.min}
                  onChange={(event) =>
                    setPriceDraft((draft) => ({ ...draft, min: event.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:w-32 sm:flex-none">
                <label htmlFor="catalog-price-max" className={SMALL_LABEL_CLASS}>
                  Max
                </label>
                <input
                  id="catalog-price-max"
                  type="number"
                  min="0"
                  step="1000"
                  inputMode="numeric"
                  placeholder="Any"
                  value={priceDraft.max}
                  onChange={(event) =>
                    setPriceDraft((draft) => ({ ...draft, max: event.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <button type="submit" className={BUTTON_CLASS}>
                Apply
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="mt-4 border-y border-white/12 bg-carbon-2">
        <div
          role="group"
          aria-label="Filter products by category"
          className="grid grid-cols-2 sm:flex sm:flex-wrap"
        >
          {FILTERS.map((filter, index) => {
            const selected = query.category === filter.slug;
            return (
              <button
                key={filter.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ category: filter.slug, page: 1 })}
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
              The catalog is being stocked. Every listing is a placeholder for now: open one to
              ask us to notify you on WhatsApp when it is ready.
            </p>
          </div>
        </div>
      )}

      {page.totalItems === 0 ? (
        <div className="mt-8">
          <LedgerNote
            kicker="Bin empty"
            title="No products match these filters"
            action={
              <button type="button" onClick={resetFilters} className="btn btn-line">
                Reset filters
              </button>
            }
          >
            <p>Nothing matches the current filters. Clear them to see the full catalog.</p>
          </LedgerNote>
        </div>
      ) : (
        <>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {page.items.map((product, index) => (
              <li key={product.slug} className="h-full">
                <Reveal className="h-full" delay={index % 4}>
                  <ProductCard product={product} />
                </Reveal>
              </li>
            ))}
          </ul>

          {page.totalPages > 1 && (
            <nav
              aria-label="Product pagination"
              className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-xs font-medium text-steel sm:text-sm">
                Page {page.page} of {page.totalPages}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => update({ page: page.page - 1 }, true)}
                  disabled={page.page === 1}
                  className="inline-flex min-h-11 items-center justify-center border border-white/15 bg-carbon-2 px-4 font-display text-sm font-bold uppercase tracking-[0.12em] text-bone transition-colors hover:border-signal hover:text-signal disabled:cursor-not-allowed disabled:border-white/5 disabled:text-steel/40 disabled:hover:border-white/5 disabled:hover:text-steel/40"
                >
                  Previous
                </button>

                {getPageItems(page.page, page.totalPages).map((item, index) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${index}`}
                      aria-hidden="true"
                      className="inline-flex h-11 w-5 items-center justify-center font-display text-steel"
                    >
                      /
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => item !== page.page && update({ page: item }, true)}
                      aria-label={item === page.page ? `Page ${item}, current page` : `Go to page ${item}`}
                      aria-current={item === page.page ? 'page' : undefined}
                      className={`inline-flex h-11 min-w-11 items-center justify-center border px-3 font-display text-base font-bold tabular-nums transition-colors ${
                        item === page.page
                          ? 'border-signal bg-signal text-carbon'
                          : 'border-white/15 bg-carbon-2 text-steel hover:border-white/40 hover:text-bone'
                      }`}
                    >
                      {String(item).padStart(2, '0')}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() => update({ page: page.page + 1 }, true)}
                  disabled={page.page === page.totalPages}
                  className="inline-flex min-h-11 items-center justify-center border border-white/15 bg-carbon-2 px-4 font-display text-sm font-bold uppercase tracking-[0.12em] text-bone transition-colors hover:border-signal hover:text-signal disabled:cursor-not-allowed disabled:border-white/5 disabled:text-steel/40 disabled:hover:border-white/5 disabled:hover:text-steel/40"
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
