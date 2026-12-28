import test from 'node:test';
import assert from 'node:assert/strict';
import type { Product } from '../lib/types.ts';
import {
  CATALOG_SORTS,
  CATALOG_STATUS_FILTERS,
  DEFAULT_CATALOG_QUERY,
  catalogPayload,
  catalogQueryString,
  filterProducts,
  getCatalogPage,
  getPageItems,
  isCatalogSort,
  isCatalogStatusFilter,
  matchesSearch,
  normalizePriceRange,
  normalizeSearchText,
  parseCatalogQuery,
  sortProducts,
  type CatalogQuery,
} from '../lib/catalog.ts';

function product(overrides: Partial<Product> & Pick<Product, 'slug' | 'name' | 'category'>): Product {
  return {
    priceIdr: 149000,
    scale: '1:64',
    status: 'ready',
    images: [{ src: '/x.svg', alt: 'x' }],
    description: [],
    recommended: false,
    waMessage: null,
    ...overrides,
  };
}

const query = (overrides: Partial<CatalogQuery> = {}): CatalogQuery => ({
  category: 'all',
  status: 'all',
  q: '',
  minPrice: null,
  maxPrice: null,
  sort: 'newest',
  page: 1,
  ...overrides,
});

test('parseCatalogQuery: reads all params and round-trips through catalogQueryString', () => {
  const parsed = parseCatalogQuery(
    '?category=figure&status=preorder&minPrice=100000&maxPrice=250000&sort=recommended&page=3',
  );
  assert.deepEqual(parsed, {
    category: 'figure',
    status: 'preorder',
    q: '',
    minPrice: 100000,
    maxPrice: 250000,
    sort: 'recommended',
    page: 3,
  });
  assert.equal(
    catalogQueryString(parsed),
    'category=figure&status=preorder&minPrice=100000&maxPrice=250000&sort=recommended&page=3',
  );
  assert.deepEqual(parseCatalogQuery(`?${catalogQueryString(parsed)}`), parsed);

  const pageOnly = parseCatalogQuery('?page=2');
  assert.deepEqual(pageOnly, query({ page: 2 }));
  assert.equal(catalogQueryString(pageOnly), 'page=2');
});

test('parseCatalogQuery: invalid values fall back to defaults', () => {
  assert.deepEqual(
    parseCatalogQuery(
      '?category=nope&status=pending&minPrice=cheap&maxPrice=expensive&sort=x&page=-2',
    ),
    query(),
  );
  assert.deepEqual(parseCatalogQuery('?page=0'), query());
  assert.deepEqual(parseCatalogQuery('?page=1.5'), query({ page: 1 }));
  assert.deepEqual(parseCatalogQuery('?page=abc'), query());
  assert.deepEqual(parseCatalogQuery(''), query());
});

test('parseCatalogQuery: minPrice/maxPrice accept non-negative integers only', () => {
  assert.deepEqual(parseCatalogQuery('?minPrice=0'), query({ minPrice: 0 }));
  assert.deepEqual(parseCatalogQuery('?maxPrice=0'), query({ maxPrice: 0 }));
  assert.deepEqual(parseCatalogQuery('?minPrice=150000'), query({ minPrice: 150000 }));

  for (const raw of ['-1', '1.5', '1e5', '', ' ', 'abc', '10px']) {
    assert.deepEqual(parseCatalogQuery(`?minPrice=${encodeURIComponent(raw)}`), query());
    assert.deepEqual(parseCatalogQuery(`?maxPrice=${encodeURIComponent(raw)}`), query());
  }
});

test('parseCatalogQuery: swaps min > max so the range is valid', () => {
  assert.deepEqual(
    parseCatalogQuery('?minPrice=250000&maxPrice=100000'),
    query({ minPrice: 100000, maxPrice: 250000 }),
  );
  assert.deepEqual(normalizePriceRange(250000, 100000), { minPrice: 100000, maxPrice: 250000 });
  assert.deepEqual(normalizePriceRange(100000, 250000), { minPrice: 100000, maxPrice: 250000 });
  assert.deepEqual(normalizePriceRange(100000, null), { minPrice: 100000, maxPrice: null });
  assert.deepEqual(normalizePriceRange(null, 100000), { minPrice: null, maxPrice: 100000 });
  assert.deepEqual(normalizePriceRange(null, null), { minPrice: null, maxPrice: null });
});

test('catalogQueryString: omits defaults and empty query', () => {
  assert.equal(catalogQueryString(query()), '');
  assert.equal(catalogQueryString(query({ status: 'ready' })), 'status=ready');
  assert.equal(catalogQueryString(query({ minPrice: 0 })), 'minPrice=0');
  assert.equal(catalogQueryString(query({ maxPrice: 250000 })), 'maxPrice=250000');
  assert.equal(catalogQueryString(query({ minPrice: 100000, maxPrice: 250000 })), 'minPrice=100000&maxPrice=250000');
  assert.equal(catalogQueryString(query({ sort: 'name-desc' })), 'sort=name-desc');
  assert.equal(catalogQueryString(query({ category: 'part', page: 2 })), 'category=part&page=2');
  assert.equal(catalogQueryString(query({ q: '  Foil   decal ' })), 'q=foil+decal');
});

test('parseCatalogQuery: q is normalized, capped, and round-trips', () => {
  assert.equal(parseCatalogQuery('?q=').q, '');
  assert.equal(parseCatalogQuery('?q=%20%20').q, '');
  assert.equal(parseCatalogQuery('?q=%20Foil%20%20%20Decal%20').q, 'foil decal');
  assert.equal(parseCatalogQuery('?q=Caf%C3%A9').q, 'cafe');
  const long = 'a'.repeat(120);
  assert.equal(parseCatalogQuery(`?q=${long}`).q.length, 80);
  const parsed = parseCatalogQuery('?q=foil+decal&sort=name-asc');
  assert.equal(parsed.q, 'foil decal');
  assert.equal(catalogQueryString(parsed), 'q=foil+decal&sort=name-asc');
  assert.deepEqual(parseCatalogQuery(`?${catalogQueryString(parsed)}`), parsed);
  assert.equal(normalizeSearchText('  Café   RÉSUMÉ '), 'cafe resume');
});

test('matchesSearch and filterProducts: search terms match name, description, keywords, scale, specs, category', () => {
  const items = [
    product({
      slug: 'decal-foil',
      name: 'Foil Decal Sheet',
      category: 'decal',
      keywords: ['waterslide', 'chrome'],
      description: ['Mirror finish for headlights.'],
      specs: [{ label: 'Material', value: 'Waterslide film' }],
      scale: null,
    }),
    product({
      slug: 'part-wheel',
      name: 'Wheel Set',
      category: 'part',
      status: 'preorder',
      description: ['Fits Café racer builds.'],
      specs: [{ label: 'Material', value: 'Resin' }],
      scale: '1:24',
    }),
    product({ slug: 'figure-01', name: 'Figure 01', category: 'figure', keywords: [], description: [] }),
  ];

  assert.ok(matchesSearch(items[0], ''));
  assert.ok(matchesSearch(items[0], 'foil decal'));
  assert.ok(matchesSearch(items[0], 'CHROME'));
  assert.ok(matchesSearch(items[0], 'headlights'));
  assert.ok(matchesSearch(items[0], 'waterslide'));
  assert.ok(matchesSearch(items[0], 'material film'));
  assert.ok(matchesSearch(items[0], 'decals'));
  assert.ok(!matchesSearch(items[0], 'foil resin'));
  assert.ok(matchesSearch(items[1], 'cafe'));
  assert.ok(matchesSearch(items[1], '1:24'));
  assert.deepEqual(filterProducts(items, 'all', 'all', null, null, 'RESIN').map((p) => p.slug), ['part-wheel']);
  assert.deepEqual(filterProducts(items, 'all', 'all', null, null, 'decal foil').map((p) => p.slug), ['decal-foil']);
  assert.deepEqual(filterProducts(items, 'part', 'ready', null, null, 'wheel'), []);
  assert.deepEqual(filterProducts(items, 'part', 'preorder', null, null, 'wheel').map((p) => p.slug), ['part-wheel']);
});

test('getCatalogPage: search filters before paginating and clamps the page', () => {
  const items = Array.from({ length: 11 }, (_, index) =>
    product({
      slug: `decal-${index + 1}`,
      name: `Decal ${String(index + 1).padStart(2, '0')}`,
      category: 'decal',
    }),
  );
  items.push(product({ slug: 'part-01', name: 'Part 01', category: 'part' }));

  const first = getCatalogPage(items, query({ q: 'decal' }));
  assert.equal(first.totalItems, 11);
  assert.equal(first.totalPages, 2);
  assert.equal(first.items.length, 9);

  const second = getCatalogPage(items, query({ q: 'decal', page: 2 }));
  assert.equal(second.page, 2);
  assert.equal(second.items.length, 2);
  assert.ok(second.items.every((item) => item.category === 'decal'));

  const clamped = getCatalogPage(items, query({ q: 'decal', page: 99 }));
  assert.equal(clamped.page, 2);

  const none = getCatalogPage(items, query({ q: 'no-such-thing' }));
  assert.equal(none.totalItems, 0);
  assert.equal(none.totalPages, 1);
  assert.equal(none.page, 1);
  assert.deepEqual(none.items, []);
});

test('filter guards and option arrays', () => {
  assert.deepEqual(
    CATALOG_STATUS_FILTERS.map((f) => f.value),
    ['all', 'ready', 'preorder', 'coming_soon', 'sold'],
  );
  assert.deepEqual(
    CATALOG_SORTS.map((s) => s.label),
    [
      'Newest added',
      'Recently updated',
      'Recommended',
      'Name (A to Z)',
      'Name (Z to A)',
      'Price (low to high)',
      'Price (high to low)',
    ],
  );
  assert.ok(isCatalogStatusFilter('coming_soon'));
  assert.ok(!isCatalogStatusFilter('pending'));
  assert.ok(!isCatalogStatusFilter(null));
  assert.ok(isCatalogSort('name-desc'));
  assert.ok(isCatalogSort('recommended'));
  assert.ok(isCatalogSort('updated'));
  assert.ok(!isCatalogSort('popular'));
});

const catalog: Product[] = [
  product({ slug: 'p-cheap', name: 'Cheap', category: 'part', priceIdr: 99999, status: 'ready' }),
  product({ slug: 'p-edge-low', name: 'Edge Low', category: 'part', priceIdr: 100000, status: 'preorder' }),
  product({ slug: 'p-edge-high', name: 'Edge High', category: 'part', priceIdr: 250000, status: 'coming_soon' }),
  product({ slug: 'p-expensive', name: 'Expensive', category: 'part', priceIdr: 250001, status: 'sold' }),
  product({ slug: 'p-null', name: 'Unlisted', category: 'part', priceIdr: null, status: 'coming_soon' }),
  product({ slug: 'a-cheap', name: 'Acc Cheap', category: 'accessories', priceIdr: 50000, status: 'sold' }),
];

test('filterProducts: status filter', () => {
  assert.deepEqual(filterProducts(catalog, 'all', 'ready').map((p) => p.slug), ['p-cheap']);
  assert.deepEqual(filterProducts(catalog, 'all', 'preorder').map((p) => p.slug), ['p-edge-low']);
  assert.deepEqual(filterProducts(catalog, 'all', 'coming_soon').map((p) => p.slug), ['p-edge-high', 'p-null']);
  assert.deepEqual(filterProducts(catalog, 'all', 'sold').map((p) => p.slug), ['p-expensive', 'a-cheap']);
  assert.equal(filterProducts(catalog, 'all').length, catalog.length);
  assert.equal(filterProducts(catalog, 'all', 'all', null, null).length, catalog.length);
});

test('filterProducts: price range is inclusive and excludes null prices when bounded', () => {
  const slugs = (minPrice: number | null, maxPrice: number | null) =>
    filterProducts(catalog, 'all', 'all', minPrice, maxPrice).map((p) => p.slug);
  assert.deepEqual(slugs(100000, 250000), ['p-edge-low', 'p-edge-high']);
  assert.deepEqual(slugs(100000, null), ['p-edge-low', 'p-edge-high', 'p-expensive']);
  assert.deepEqual(slugs(null, 100000), ['p-cheap', 'p-edge-low', 'a-cheap']);
  assert.deepEqual(slugs(250001, null), ['p-expensive']);
  // Bounds are inclusive at both ends.
  assert.deepEqual(slugs(99999, 99999), ['p-cheap']);
  assert.deepEqual(slugs(250001, 250001), ['p-expensive']);
  // No bounds includes unlisted products; any bound excludes them.
  assert.ok(slugs(null, null).includes('p-null'));
  assert.ok(!slugs(0, null).includes('p-null'));
  assert.ok(!slugs(null, 999999).includes('p-null'));
  // Reversed bounds are swapped.
  assert.deepEqual(slugs(250000, 100000), ['p-edge-low', 'p-edge-high']);
});

test('filterProducts: all filters AND together', () => {
  assert.deepEqual(
    filterProducts(catalog, 'part', 'coming_soon', 100000, 250000).map((p) => p.slug),
    ['p-edge-high'],
  );
  assert.deepEqual(filterProducts(catalog, 'part', 'coming_soon', 100000, null).map((p) => p.slug), [
    'p-edge-high',
  ]);
  assert.deepEqual(filterProducts(catalog, 'accessories', 'coming_soon'), []);
  assert.deepEqual(filterProducts(catalog, 'part', 'sold', 0, 100000), []);
  // Default args keep the old 2-argument call working.
  assert.deepEqual(filterProducts(catalog, 'part').length, 5);
});

test('sortProducts: name-desc uses numeric-aware reverse name order', () => {
  const items = [
    product({ slug: 'a', name: 'Part 2', category: 'part' }),
    product({ slug: 'b', name: 'Part 10', category: 'part' }),
    product({ slug: 'c', name: 'Decal 1', category: 'part' }),
  ];
  assert.deepEqual(sortProducts(items, 'name-asc').map((p) => p.slug), ['c', 'a', 'b']);
  assert.deepEqual(sortProducts(items, 'name-desc').map((p) => p.slug), ['b', 'a', 'c']);
});

test('sortProducts: recommended first, then newest, then name', () => {
  const items = [
    product({ slug: 'old-rec', name: 'Old Rec', category: 'part', recommended: true, createdAt: '2026-01-01T00:00:00Z' }),
    product({ slug: 'new-rec', name: 'New Rec', category: 'part', recommended: true, createdAt: '2026-03-01T00:00:00Z' }),
    product({ slug: 'new-plain', name: 'New Plain', category: 'part', createdAt: '2026-04-01T00:00:00Z' }),
    product({ slug: 'same-day-b', name: 'Beta', category: 'part', createdAt: '2026-02-01T00:00:00Z' }),
    product({ slug: 'same-day-a', name: 'Alpha', category: 'part', createdAt: '2026-02-01T00:00:00Z' }),
    product({ slug: 'no-date', name: 'No Date', category: 'part' }),
  ];
  assert.deepEqual(sortProducts(items, 'recommended').map((p) => p.slug), [
    'new-rec',
    'old-rec',
    'new-plain',
    'same-day-a',
    'same-day-b',
    'no-date',
  ]);
});

test('sortProducts: price sorts keep null prices last in both directions', () => {
  const items = [
    product({ slug: 'null-b', name: 'Beta', category: 'part', priceIdr: null }),
    product({ slug: 'price-2', name: 'Two', category: 'part', priceIdr: 200000 }),
    product({ slug: 'null-a', name: 'Alpha', category: 'part', priceIdr: null }),
    product({ slug: 'price-1', name: 'One', category: 'part', priceIdr: 100000 }),
  ];
  assert.deepEqual(sortProducts(items, 'price-asc').map((p) => p.slug), [
    'price-1',
    'price-2',
    'null-a',
    'null-b',
  ]);
  assert.deepEqual(sortProducts(items, 'price-desc').map((p) => p.slug), [
    'price-2',
    'price-1',
    'null-a',
    'null-b',
  ]);
});

test('sortProducts: newest by createdAt, missing dates last, name tie-break', () => {
  const items = [
    product({ slug: 'b', name: 'Beta', category: 'part', createdAt: '2026-02-01T00:00:00Z' }),
    product({ slug: 'a', name: 'Alpha', category: 'part', createdAt: '2026-02-01T00:00:00Z' }),
    product({ slug: 'c', name: 'Gamma', category: 'part', createdAt: '2026-05-01T00:00:00Z' }),
    product({ slug: 'd', name: 'Delta', category: 'part' }),
  ];
  assert.deepEqual(sortProducts(items, 'newest').map((p) => p.slug), ['c', 'a', 'b', 'd']);
});

test('sortProducts: recently updated uses updatedAt, then createdAt, then name', () => {
  const items = [
    product({
      slug: 'edited-old',
      name: 'Alpha',
      category: 'part',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-06-01T00:00:00Z',
    }),
    product({
      slug: 'edited-new',
      name: 'Beta',
      category: 'part',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-06-05T00:00:00Z',
    }),
    product({
      slug: 'newer-but-untouched',
      name: 'Gamma',
      category: 'part',
      createdAt: '2026-05-01T00:00:00Z',
      updatedAt: '2026-05-01T00:00:00Z',
    }),
    product({
      slug: 'no-updated',
      name: 'Delta',
      category: 'part',
      createdAt: '2026-05-15T00:00:00Z',
    }),
  ];
  assert.deepEqual(sortProducts(items, 'updated').map((p) => p.slug), [
    'edited-new',
    'edited-old',
    'newer-but-untouched',
    'no-updated',
  ]);
  // Newest added ignores updatedAt.
  assert.deepEqual(sortProducts(items, 'newest').map((p) => p.slug), [
    'no-updated',
    'newer-but-untouched',
    'edited-old',
    'edited-new',
  ]);
});

test('getCatalogPage: combined filters, pagination, clamping, empty', () => {
  const many = Array.from({ length: 10 }, (_, index) =>
    product({
      slug: `p-${index + 1}`,
      name: `Item ${String(index + 1).padStart(2, '0')}`,
      category: index % 2 === 0 ? 'part' : 'decal',
      status: index < 6 ? 'ready' : 'preorder',
      priceIdr: index < 3 ? 50000 : index < 6 ? 150000 : 300000,
    }),
  );

  const filtered = getCatalogPage(
    many,
    query({ status: 'ready', minPrice: 100000, maxPrice: 250000, sort: 'name-asc', page: 1 }),
    2,
  );
  assert.equal(filtered.totalItems, 3);
  assert.equal(filtered.totalPages, 2);
  assert.deepEqual(filtered.items.map((p) => p.slug), ['p-4', 'p-5']);
  assert.equal(filtered.startIndex, 0);
  assert.equal(filtered.endIndex, 2);

  const second = getCatalogPage(
    many,
    query({ status: 'ready', minPrice: 100000, maxPrice: 250000, sort: 'name-asc', page: 2 }),
    2,
  );
  assert.deepEqual(second.items.map((p) => p.slug), ['p-6']);
  assert.equal(second.startIndex, 2);
  assert.equal(second.endIndex, 3);

  const clamped = getCatalogPage(
    many,
    query({ category: 'part', status: 'ready', minPrice: 0, sort: 'name-asc', page: 99 }),
    4,
  );
  assert.equal(clamped.totalItems, 3);
  assert.equal(clamped.page, 1);
  assert.deepEqual(clamped.items.map((p) => p.slug), ['p-1', 'p-3', 'p-5']);

  const clampToLast = getCatalogPage(many, query({ status: 'preorder', sort: 'name-asc', page: 99 }), 2);
  assert.equal(clampToLast.totalPages, 2);
  assert.equal(clampToLast.page, 2);
  assert.deepEqual(clampToLast.items.map((p) => p.slug), ['p-9', 'p-10']);

  const swapped = getCatalogPage(
    many,
    query({ category: 'part', status: 'ready', minPrice: 200000, maxPrice: 100000, sort: 'name-asc' }),
    4,
  );
  assert.deepEqual(swapped.items.map((p) => p.slug), ['p-5']);

  const empty = getCatalogPage(
    many,
    query({ category: 'figure', status: 'sold', minPrice: 0, maxPrice: 1000, page: 3 }),
    4,
  );
  assert.deepEqual(empty, {
    items: [],
    page: 1,
    totalPages: 1,
    totalItems: 0,
    startIndex: 0,
    endIndex: 0,
  });

  const unlistedOnly = getCatalogPage(many, query({}), 4);
  assert.equal(unlistedOnly.totalItems, 10);
  const bounded = getCatalogPage(many, query({ minPrice: 0 }), 4);
  assert.equal(bounded.totalItems, 10);
});

test('getCatalogPage: minPrice/maxPrice exclude products with no price', () => {
  const items = [
    product({ slug: 'listed', name: 'Listed', category: 'part', priceIdr: 100000 }),
    product({ slug: 'unlisted', name: 'Unlisted', category: 'part', priceIdr: null }),
  ];
  assert.equal(getCatalogPage(items, query()).totalItems, 2);
  assert.deepEqual(getCatalogPage(items, query({ minPrice: 0 })).items.map((p) => p.slug), ['listed']);
  assert.deepEqual(
    getCatalogPage(items, query({ maxPrice: 999999 })).items.map((p) => p.slug),
    ['listed'],
  );
});

test('getPageItems: all pages when few, ellipsis gaps when many', () => {
  assert.deepEqual(getPageItems(1, 1), [1]);
  assert.deepEqual(getPageItems(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(getPageItems(3, 7), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(getPageItems(5, 12), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 12]);
  assert.deepEqual(getPageItems(1, 8), [1, 2, 'ellipsis', 8]);
  assert.deepEqual(getPageItems(12, 12), [1, 'ellipsis', 11, 12]);
});

test('catalogPayload: returns page plus counts for every category', () => {
  const items = [
    product({ slug: 'p1', name: 'Part 01', category: 'part' }),
    product({ slug: 'p2', name: 'Part 02', category: 'part' }),
    product({ slug: 'd1', name: 'Decal 01', category: 'decal' }),
    product({ slug: 'f1', name: 'Figure 01', category: 'figure' }),
  ];
  const all = catalogPayload(items, DEFAULT_CATALOG_QUERY);
  assert.deepEqual(all.counts, { all: 4, part: 2, accessories: 0, decal: 1, figure: 1 });
  assert.equal(all.page.totalItems, 4);
  assert.equal(all.page.items.length, 4);

  const decals = catalogPayload(items, { ...DEFAULT_CATALOG_QUERY, category: 'decal', q: 'decal' });
  assert.equal(decals.page.totalItems, 1);
  assert.equal(decals.page.items[0].slug, 'd1');
  assert.deepEqual(decals.counts, { all: 4, part: 2, accessories: 0, decal: 1, figure: 1 });

  const none = catalogPayload(items, { ...DEFAULT_CATALOG_QUERY, status: 'sold' });
  assert.equal(none.page.totalItems, 0);
  assert.equal(none.page.page, 1);
});
