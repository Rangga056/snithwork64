import { CATEGORY_BY_SLUG, isCategorySlug } from './categories.ts';
import type { CategorySlug, Product, ProductStatus } from './types.ts';

export const CATALOG_PAGE_SIZE = 9;
export const CATALOG_SEARCH_MAX_LENGTH = 80;

export type CatalogCategory = CategorySlug | 'all';
export type CatalogSort =
  | 'newest'
  | 'updated'
  | 'recommended'
  | 'name-asc'
  | 'name-desc'
  | 'price-asc'
  | 'price-desc';
export type CatalogStatusFilter = 'all' | ProductStatus;

export const DEFAULT_CATALOG_SORT: CatalogSort = 'newest';

export const CATALOG_SORTS: { value: CatalogSort; label: string }[] = [
  { value: 'newest', label: 'Newest added' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'recommended', label: 'Recommended' },
  { value: 'name-asc', label: 'Name (A to Z)' },
  { value: 'name-desc', label: 'Name (Z to A)' },
  { value: 'price-asc', label: 'Price (low to high)' },
  { value: 'price-desc', label: 'Price (high to low)' },
];

export const CATALOG_STATUS_FILTERS: { value: CatalogStatusFilter; label: string }[] = [
  { value: 'all', label: 'All availability' },
  { value: 'ready', label: 'Ready' },
  { value: 'preorder', label: 'Pre-order' },
  { value: 'coming_soon', label: 'Coming soon' },
  { value: 'sold', label: 'Sold' },
];

export interface CatalogQuery {
  category: CatalogCategory;
  status: CatalogStatusFilter;
  /** Trimmed search text; empty string means no search. */
  q: string;
  /** Inclusive lower bound in IDR; null means no lower bound. */
  minPrice: number | null;
  /** Inclusive upper bound in IDR; null means no upper bound. */
  maxPrice: number | null;
  sort: CatalogSort;
  page: number;
}

export interface CatalogPage {
  items: Product[];
  page: number;
  totalPages: number;
  totalItems: number;
  /** Zero-based index of the first item on this page. */
  startIndex: number;
  /** Zero-based exclusive index after the last item on this page. */
  endIndex: number;
}

export interface CatalogPayload {
  page: CatalogPage;
  counts: Record<CatalogCategory, number>;
}

export const DEFAULT_CATALOG_QUERY: CatalogQuery = {
  category: 'all',
  status: 'all',
  q: '',
  minPrice: null,
  maxPrice: null,
  sort: DEFAULT_CATALOG_SORT,
  page: 1,
};

export function catalogQueryKey(query: CatalogQuery): string {
  return `${query.category}|${query.status}|${query.sort}|${query.page}`;
}

export function catalogPayload(products: Product[], query: CatalogQuery): CatalogPayload {
  const counts: Record<CatalogCategory, number> = {
    all: products.length,
    part: 0,
    accessories: 0,
    decal: 0,
    figure: 0,
  };
  for (const product of products) counts[product.category] += 1;
  return { page: getCatalogPage(products, query), counts };
}

export function isCatalogSort(value: unknown): value is CatalogSort {
  return typeof value === 'string' && CATALOG_SORTS.some((sort) => sort.value === value);
}

export function isCatalogStatusFilter(value: unknown): value is CatalogStatusFilter {
  return typeof value === 'string' && CATALOG_STATUS_FILTERS.some((filter) => filter.value === value);
}

/** Swaps reversed bounds so min is never greater than max. */
export function normalizePriceRange(
  minPrice: number | null,
  maxPrice: number | null,
): { minPrice: number | null; maxPrice: number | null } {
  if (minPrice != null && maxPrice != null && minPrice > maxPrice) {
    return { minPrice: maxPrice, maxPrice: minPrice };
  }
  return { minPrice, maxPrice };
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSearchQuery(raw: string | null): string {
  if (!raw) return '';
  return normalizeSearchText(raw).slice(0, CATALOG_SEARCH_MAX_LENGTH).trim();
}

/** Every search term must appear somewhere in the product's searchable text. */
export function matchesSearch(product: Product, search: string): boolean {
  const normalized = normalizeSearchText(search);
  if (!normalized) return true;
  const category = CATEGORY_BY_SLUG[product.category];
  const haystack = normalizeSearchText(
    [
      product.name,
      product.slug,
      category?.label ?? '',
      category?.plural ?? '',
      product.scale ?? '',
      ...(product.keywords ?? []),
      ...product.description,
      ...(product.specs ?? []).flatMap((spec) => [spec.label, spec.value]),
    ].join(' '),
  );
  return normalized.split(' ').every((term) => haystack.includes(term));
}

function parsePriceBound(raw: string | null): number | null {
  if (raw == null || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseCatalogQuery(search: string): CatalogQuery {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const rawCategory = params.get('category');
  const rawStatus = params.get('status');
  const rawSort = params.get('sort');
  const rawPage = Number.parseInt(params.get('page') ?? '', 10);
  const range = normalizePriceRange(
    parsePriceBound(params.get('minPrice')),
    parsePriceBound(params.get('maxPrice')),
  );

  return {
    category: isCategorySlug(rawCategory) ? rawCategory : 'all',
    status: isCatalogStatusFilter(rawStatus) ? rawStatus : 'all',
    q: normalizeSearchQuery(params.get('q')),
    minPrice: range.minPrice,
    maxPrice: range.maxPrice,
    sort: isCatalogSort(rawSort) ? rawSort : DEFAULT_CATALOG_SORT,
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

/** Serializes only non-default values, without the leading "?" or hash. */
export function catalogQueryString(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.category !== 'all') params.set('category', query.category);
  if (query.status !== 'all') params.set('status', query.status);
  const q = normalizeSearchQuery(query.q);
  if (q) params.set('q', q);
  if (query.minPrice != null) params.set('minPrice', String(query.minPrice));
  if (query.maxPrice != null) params.set('maxPrice', String(query.maxPrice));
  if (query.sort !== DEFAULT_CATALOG_SORT) params.set('sort', query.sort);
  if (query.page > 1) params.set('page', String(query.page));
  return params.toString();
}

export function filterProducts(
  products: Product[],
  category: CatalogCategory,
  status: CatalogStatusFilter = 'all',
  minPrice: number | null = null,
  maxPrice: number | null = null,
  search = '',
): Product[] {
  const range = normalizePriceRange(minPrice, maxPrice);
  const hasRange = range.minPrice != null || range.maxPrice != null;
  return products.filter(
    (product) =>
      (category === 'all' || product.category === category) &&
      (status === 'all' || product.status === status) &&
      matchesSearch(product, search) &&
      (!hasRange ||
        (product.priceIdr != null &&
          (range.minPrice == null || product.priceIdr >= range.minPrice) &&
          (range.maxPrice == null || product.priceIdr <= range.maxPrice))),
  );
}

function byName(a: Product, b: Product): number {
  return a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' });
}

function dateMs(value?: string | null): number {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function byNewest(a: Product, b: Product): number {
  return dateMs(b.createdAt) - dateMs(a.createdAt) || byName(a, b);
}

function byUpdated(a: Product, b: Product): number {
  return (
    dateMs(b.updatedAt) - dateMs(a.updatedAt) ||
    dateMs(b.createdAt) - dateMs(a.createdAt) ||
    byName(a, b)
  );
}

export function sortProducts(products: Product[], sort: CatalogSort): Product[] {
  const list = [...products];
  if (sort === 'name-asc') {
    list.sort(byName);
    return list;
  }
  if (sort === 'name-desc') {
    list.sort((a, b) => byName(b, a));
    return list;
  }
  if (sort === 'newest') {
    list.sort(byNewest);
    return list;
  }
  if (sort === 'updated') {
    list.sort(byUpdated);
    return list;
  }
  if (sort === 'recommended') {
    list.sort(
      (a, b) =>
        Number(Boolean(b.recommended)) - Number(Boolean(a.recommended)) || byNewest(a, b),
    );
    return list;
  }
  // Price sorts keep products without a price at the end in both directions.
  list.sort((a, b) => {
    const aNull = a.priceIdr == null;
    const bNull = b.priceIdr == null;
    if (aNull && bNull) return byName(a, b);
    if (aNull) return 1;
    if (bNull) return -1;
    const diff = sort === 'price-asc' ? a.priceIdr! - b.priceIdr! : b.priceIdr! - a.priceIdr!;
    return diff || byName(a, b);
  });
  return list;
}

export function getCatalogPage(
  products: Product[],
  query: CatalogQuery,
  pageSize = CATALOG_PAGE_SIZE,
): CatalogPage {
  const sorted = sortProducts(
    filterProducts(products, query.category, query.status, query.minPrice, query.maxPrice, query.q),
    query.sort,
  );
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const requested = Number.isFinite(query.page) ? Math.floor(query.page) : 1;
  const page = Math.min(Math.max(1, requested), totalPages);
  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  return {
    items: sorted.slice(startIndex, endIndex),
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  };
}

/** Page numbers with ellipsis gaps; shows every page when there are 7 or fewer. */
export function getPageItems(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const items: (number | 'ellipsis')[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) items.push('ellipsis');
    items.push(page);
    previous = page;
  }
  return items;
}
