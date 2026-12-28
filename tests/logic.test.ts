import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Product } from '../lib/types.ts';
import { getSimilar, getRecommended } from '../lib/recommend.ts';
import { WHATSAPP_NUMBER, normalizeWhatsAppNumber, waHref, waLink, productMessage, askMessage } from '../lib/whatsapp.ts';
import { formatIdr, usdValue, formatUsdApprox, formatRateDate } from '../lib/currency.ts';
import { validateArticle, validateBuild, validateProduct, validateSite } from '../lib/validate.ts';
import { DEFAULT_THEME, themeStyle } from '../lib/theme.ts';
import { DEFAULT_SEO } from '../lib/seo.ts';
import {
  catalogQueryString,
  filterProducts,
  getCatalogPage,
  getPageItems,
  parseCatalogQuery,
  sortProducts,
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

const catalog: Product[] = [
  product({ slug: 'part-01', name: 'Part 01', category: 'part' }),
  product({ slug: 'part-02', name: 'Part 02', category: 'part', recommended: true }),
  product({ slug: 'part-03', name: 'Part 03', category: 'part' }),
  product({ slug: 'acc-01', name: 'Accessories 01', category: 'accessories' }),
  product({ slug: 'acc-02', name: 'Accessories 02', category: 'accessories', recommended: true }),
  product({ slug: 'decal-01', name: 'Decal 01', category: 'decal' }),
  product({ slug: 'fig-01', name: 'Figure 01', category: 'figure' }),
];

test('getSimilar: same category only, excludes current, respects limit', () => {
  const current = catalog[0];
  const similar = getSimilar(catalog, current);
  assert.deepEqual(similar.map((p) => p.slug), ['part-02', 'part-03']);
  assert.equal(getSimilar(catalog, current, 1).length, 1);
  assert.ok(similar.every((p) => p.category === current.category && p.slug !== current.slug));
});

test('getRecommended: prioritizes flagged, fills from other categories, excludes current and excludeSlugs, no dupes', () => {
  const current = catalog[0];
  const rec = getRecommended(catalog, current, ['part-03'], 4);
  assert.deepEqual(rec.map((p) => p.slug), ['part-02', 'acc-02', 'acc-01', 'decal-01']);
  assert.ok(rec.every((p) => p.slug !== current.slug && p.slug !== 'part-03'));
  assert.equal(new Set(rec.map((p) => p.slug)).size, rec.length);

  // Flagged from another category first, then other categories, then remaining same-category.
  const rec2 = getRecommended(catalog, catalog[3], [], 6);
  assert.deepEqual(rec2.map((p) => p.slug), ['part-02', 'acc-02', 'part-01', 'part-03', 'decal-01', 'fig-01']);
  assert.equal(getRecommended(catalog, catalog[3], [], 4).length, 4);

  // Never exceeds limit and never includes duplicates in input.
  const dupes = [...catalog, catalog[4]];
  const rec3 = getRecommended(dupes, current, [], 10);
  assert.equal(new Set(rec3.map((p) => p.slug)).size, rec3.length);
  assert.ok(!rec3.some((p) => p.slug === current.slug));

  // Empty catalog returns [].
  assert.deepEqual(getRecommended([], current), []);
  assert.deepEqual(getRecommended([current], current), []);
  assert.deepEqual(getSimilar([current], current), []);
});

test('whatsapp: link encoding round-trips spaces and special chars', () => {
  assert.equal(WHATSAPP_NUMBER, '6285878698151');
  assert.equal(normalizeWhatsAppNumber('+62 812-3456-7890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber('0812 3456 7890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber('abc'), null);
  assert.equal(waHref('628111111111'), 'https://wa.me/628111111111');
  assert.ok(waLink('Hi', '628111111111').startsWith('https://wa.me/628111111111?text='));
  const text = "Hi snithwork64! I'd like Part 01 (IDR 149.000) & more? #1";
  const link = waLink(text);
  assert.ok(link.startsWith('https://wa.me/6285878698151?text='));
  const encoded = link.split('?text=')[1];
  assert.ok(!encoded.includes(' '));
  assert.equal(decodeURIComponent(encoded), text);
});

test('whatsapp: status message branches and custom waMessage', () => {
  const url = 'https://example.com/products/part-01';
  const base = { name: 'Part 01', priceIdr: 149000, waMessage: null };

  assert.equal(
    productMessage({ ...base, status: 'ready' }, url),
    `Hi snithwork64! I'd like to order Part 01 (IDR 149.000). Link: ${url}`,
  );
  assert.equal(
    productMessage({ ...base, status: 'preorder' }, url),
    `Hi snithwork64! I'd like to order Part 01 (IDR 149.000). Link: ${url}`,
  );
  assert.equal(
    productMessage({ name: 'Part 01', priceIdr: null, status: 'coming_soon', waMessage: null }, url),
    `Hi snithwork64, please notify me when Part 01 is available. Link: ${url}`,
  );
  assert.equal(
    productMessage({ ...base, status: 'sold' }, url),
    `Hi snithwork64, is Part 01 available again? Link: ${url}`,
  );
  assert.equal(
    productMessage({ ...base, status: 'ready', waMessage: '  Custom message  ' }, url),
    'Custom message',
  );
  assert.equal(
    productMessage({ name: 'Part 01', priceIdr: null, status: 'coming_soon', waMessage: '   ' }, url),
    `Hi snithwork64, please notify me when Part 01 is available. Link: ${url}`,
  );
  assert.equal(askMessage({ name: 'Part 01' }, url), `Hi snithwork64, I have a question about Part 01. Link: ${url}`);
  assert.ok(askMessage({ name: 'Part 01' }, url).includes(url));
});

test('currency: IDR formatting, USD conversion, rate date', () => {
  assert.equal(formatIdr(149000), 'IDR 149.000');
  assert.equal(formatIdr(1250000), 'IDR 1.250.000');
  const rate = { rate: 0.00006, updatedAt: null };
  assert.ok(Math.abs(usdValue(149000, rate) - 17.88) < 1e-9);
  assert.equal(formatUsdApprox(149000, rate), '≈ US$17.88');
  assert.equal(formatUsdApprox(1250000, rate), '≈ US$150.00');
  assert.equal(formatRateDate('Tue, 23 Dec 2026 00:00:01 +0000'), '23 Dec 2026');
  assert.equal(formatRateDate('nonsense'), null);
  assert.equal(formatRateDate(null), null);
});

test('validateProduct: price required unless coming_soon, category must be one of four', () => {
  const base = {
    slug: 'part-01',
    name: 'Part 01',
    category: 'part',
    priceIdr: 149000,
    scale: '1:64',
    status: 'ready',
    images: [{ src: '/a.svg', alt: 'a', width: 1200, height: 900 }],
    description: ['Desc'],
    recommended: true,
    waMessage: null,
  };
  const ok = validateProduct(base, 'test');
  assert.equal(ok.priceIdr, 149000);
  assert.deepEqual(ok.images[0], { src: '/a.svg', alt: 'a', width: 1200, height: 900 });

  assert.throws(() => validateProduct({ ...base, priceIdr: null }, 'test'), /priceIdr/);
  assert.throws(() => validateProduct({ ...base, priceIdr: 0 }, 'test'), /priceIdr/);
  assert.throws(() => validateProduct({ ...base, status: 'sold', priceIdr: undefined }, 'test'), /priceIdr/);
  assert.throws(() => validateProduct({ ...base, priceIdr: 9.5 }, 'test'), /priceIdr/);
  assert.throws(() => validateProduct({ ...base, priceIdr: -5 }, 'test'), /priceIdr/);

  const comingSoon = validateProduct(
    { ...base, status: 'coming_soon', priceIdr: null, recommended: undefined, waMessage: undefined },
    'test',
  );
  assert.equal(comingSoon.priceIdr, null);
  assert.equal(comingSoon.recommended, false);
  assert.equal(comingSoon.waMessage, null);
  assert.equal(validateProduct({ ...base, status: 'coming_soon', priceIdr: 0 }, 'test').priceIdr, null);
  assert.equal(validateProduct({ ...base, status: 'coming_soon', priceIdr: undefined }, 'test').priceIdr, null);

  assert.throws(() => validateProduct({ ...base, category: 'shoes' }, 'test'), /category/);
  assert.throws(() => validateProduct({ ...base, status: 'pending' }, 'test'), /status/);
  assert.throws(() => validateProduct({ ...base, name: '  ' }, 'test'), /name/);
  assert.throws(() => validateProduct({ ...base, images: [] }, 'test'), /images/);
  assert.throws(() => validateProduct({ ...base, images: [{ src: '/a.svg', alt: '' }] }, 'test'), /alt/);
  assert.throws(() => validateProduct({ ...base, description: 'nope' }, 'test'), /description/);
  // Error names the source.
  assert.throws(() => validateProduct({ ...base, category: 'shoes' }, 'content/products/x.json'), /content\/products\/x\.json/);

  const withSpecs = validateProduct(
    { ...base, specs: [{ label: ' Material ', value: ' Resin ' }, { label: 'Scale', value: '1:64' }] },
    'test',
  );
  assert.deepEqual(withSpecs.specs, [
    { label: 'Material', value: 'Resin' },
    { label: 'Scale', value: '1:64' },
  ]);
  assert.equal('specs' in validateProduct({ ...base, specs: [] }, 'test'), false);
  assert.equal('specs' in validateProduct(base, 'test'), false);
  assert.throws(() => validateProduct({ ...base, specs: 'nope' }, 'test'), /specs/);
  assert.throws(() => validateProduct({ ...base, specs: ['nope'] }, 'test'), /specs\[0\]/);
  assert.throws(() => validateProduct({ ...base, specs: [{ label: ' ', value: 'Resin' }] }, 'test'), /specs\[0\]\.label/);
  assert.throws(() => validateProduct({ ...base, specs: [{ label: 'Material', value: '' }] }, 'test'), /specs\[0\]\.value/);
});

test('local content files pass validation', () => {
  const root = process.cwd();
  const site = JSON.parse(readFileSync(path.join(root, 'content', 'site.json'), 'utf8'));
  assert.equal(validateSite(site, 'content/site.json').heroSlides.length, 3);

  const dir = path.join(root, 'content', 'products');
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 12);
  const categories = new Set<string>();
  for (const file of files) {
    const raw = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
    const p = validateProduct(raw, `content/products/${file}`);
    assert.equal(p.slug, file.replace(/\.json$/, ''));
    assert.equal(p.status, 'coming_soon');
    assert.equal(p.priceIdr, null);
    assert.equal(p.images.length, 2);
    categories.add(p.category);
  }
  assert.deepEqual([...categories].sort(), ['accessories', 'decal', 'figure', 'part']);

  assert.throws(() => validateSite({ ...site, heroSlides: [] }, 'content/site.json'), /heroSlides/);
  assert.throws(() => validateSite({ ...site, marqueeTexts: [] }, 'content/site.json'), /marqueeTexts/);
  assert.throws(() => validateSite({ ...site, currency: { base: 'USD', secondary: null } }, 'content/site.json'), /currency/);
  assert.throws(() => validateSite({ ...site, contact: { ...site.contact, whatsappNumber: '' } }, 'content/site.json'), /contact/);
  assert.equal(validateSite({ ...site, contact: { ...site.contact, whatsappNumber: '+62 858-7869-8151' } }, 'test').contact.whatsappNumber, '6285878698151');
  assert.equal(validateSite({ ...site, contact: { ...site.contact, whatsappNumber: '0858 7869 8151' } }, 'test').contact.whatsappNumber, '6285878698151');

  assert.equal(validateSite(site, 'content/site.json').theme.accent, '#FFB000');
  assert.equal(validateSite(site, 'content/site.json').copy.heroEyebrow, 'Part · Accessories · Decal · Figure');
  const noCopy = { ...site };
  delete noCopy.copy;
  assert.equal(validateSite(noCopy, 'test').copy.catalogEyebrow, 'Catalog');
  assert.throws(
    () => validateSite({ ...site, copy: { ...site.copy, heroEyebrow: '  ' } }, 'test'),
    /copy\.heroEyebrow/,
  );
  assert.equal(validateSite(site, 'content/site.json').seo.title, DEFAULT_SEO.title);
  const noSeo = { ...site };
  delete noSeo.seo;
  assert.deepEqual(validateSite(noSeo, 'test').seo, DEFAULT_SEO);
  assert.throws(
    () => validateSite({ ...site, seo: { ...site.seo, title: ' ' } }, 'test'),
    /seo\.title/,
  );
  const noTheme = { ...site };
  delete noTheme.theme;
  assert.equal(validateSite(noTheme, 'test').theme.accent, DEFAULT_THEME.accent);
  assert.throws(
    () => validateSite({ ...site, theme: { ...site.theme, accent: 'orange' } }, 'test'),
    /theme\.accent/,
  );
});

test('theme: 3-color palette derives CSS variables and contrast text', () => {
  const style = themeStyle({ primary: '#0A1220', secondary: '#101820', accent: '#123456' });
  assert.equal(style['--carbon'], '#0A1220');
  assert.equal(style['--carbon-2'], '#101820');
  assert.equal(style['--signal'], '#123456');
  assert.equal(style['--bone'], '#F4F1EA');
  assert.match(style['--signal-bright'], /^#[0-9A-F]{6}$/);
  assert.notEqual(style['--signal-bright'], '#123456');
  assert.match(style['--steel'], /^#[0-9A-F]{6}$/);
  assert.match(style['--carbon-3'], /^#[0-9A-F]{6}$/);

  const light = themeStyle({ ...DEFAULT_THEME, primary: '#F5F5F0' });
  assert.equal(light['--bone'], '#0B0C0E');
});

test('catalog: filter, sort, paginate, and URL params', () => {
  const items = [
    product({ slug: 'a', name: 'Part 10', category: 'part', priceIdr: null, createdAt: '2026-01-01T00:00:00Z' }),
    product({ slug: 'b', name: 'Part 2', category: 'part', priceIdr: 200000, createdAt: '2026-03-01T00:00:00Z' }),
    product({ slug: 'c', name: 'Decal 1', category: 'decal', priceIdr: 100000, createdAt: '2026-02-01T00:00:00Z' }),
  ];

  assert.deepEqual(filterProducts(items, 'part').map((p) => p.slug), ['a', 'b']);
  assert.deepEqual(sortProducts(items, 'name-asc').map((p) => p.name), ['Decal 1', 'Part 2', 'Part 10']);
  assert.deepEqual(sortProducts(items, 'newest').map((p) => p.slug), ['b', 'c', 'a']);
  assert.deepEqual(sortProducts(items, 'price-asc').map((p) => p.slug), ['c', 'b', 'a']);
  assert.deepEqual(sortProducts(items, 'price-desc').map((p) => p.slug), ['b', 'c', 'a']);

  const many = Array.from({ length: 10 }, (_, index) =>
    product({
      slug: `p-${index + 1}`,
      name: `Item ${String(index + 1).padStart(2, '0')}`,
      category: 'part',
    }),
  );
  const first = getCatalogPage(many, { category: 'all', status: 'all', q: '', minPrice: null, maxPrice: null, sort: 'name-asc', page: 1 }, 4);
  assert.equal(first.totalPages, 3);
  assert.equal(first.totalItems, 10);
  assert.deepEqual(first.items.map((p) => p.slug), ['p-1', 'p-2', 'p-3', 'p-4']);
  assert.equal(first.startIndex, 0);
  assert.equal(first.endIndex, 4);

  const clamped = getCatalogPage(many, { category: 'all', status: 'all', q: '', minPrice: null, maxPrice: null, sort: 'name-asc', page: 99 }, 4);
  assert.equal(clamped.page, 3);
  assert.deepEqual(clamped.items.map((p) => p.slug), ['p-9', 'p-10']);

  const empty = getCatalogPage([], { category: 'all', status: 'all', q: '', minPrice: null, maxPrice: null, sort: 'newest', page: 3 }, 4);
  assert.deepEqual(empty, { items: [], page: 1, totalPages: 1, totalItems: 0, startIndex: 0, endIndex: 0 });

  assert.deepEqual(parseCatalogQuery('?category=figure&sort=price-desc&page=3'), {
    category: 'figure',
    status: 'all',
    q: '',
    minPrice: null,
    maxPrice: null,
    sort: 'price-desc',
    page: 3,
  });
  assert.deepEqual(parseCatalogQuery('?category=nope&sort=x&page=-2'), {
    category: 'all',
    status: 'all',
    q: '',
    minPrice: null,
    maxPrice: null,
    sort: 'newest',
    page: 1,
  });
  assert.equal(catalogQueryString({ category: 'all', status: 'all', q: '', minPrice: null, maxPrice: null, sort: 'newest', page: 1 }), '');
  assert.equal(
    catalogQueryString({ category: 'part', status: 'all', q: '', minPrice: null, maxPrice: null, sort: 'price-asc', page: 2 }),
    'category=part&sort=price-asc&page=2',
  );

  assert.deepEqual(getPageItems(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(getPageItems(5, 12), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 12]);
  assert.deepEqual(getPageItems(1, 8), [1, 2, 'ellipsis', 8]);
});

test('validateProduct: marketplace URLs are optional http(s) URLs', () => {
  const base = {
    slug: 'part-01',
    name: 'Part 01',
    category: 'part',
    priceIdr: 149000,
    status: 'ready',
    images: [{ src: '/a.svg', alt: 'a' }],
    description: [],
  };
  const withLinks = validateProduct(
    {
      ...base,
      shopeeUrl: ' https://shopee.co.id/product/1 ',
      tokopediaUrl: 'https://www.tokopedia.com/x',
      tiktokShopUrl: null,
    },
    'test',
  );
  assert.equal(withLinks.shopeeUrl, 'https://shopee.co.id/product/1');
  assert.equal(withLinks.tokopediaUrl, 'https://www.tokopedia.com/x');
  assert.equal('tiktokShopUrl' in withLinks, false);
  assert.throws(() => validateProduct({ ...base, shopeeUrl: 'shopee.co.id/x' }, 'test'), /shopeeUrl/);
  assert.throws(() => validateProduct({ ...base, tokopediaUrl: 123 }, 'test'), /tokopediaUrl/);
});

test('validateSite: seasonal defaults true and help accepts defaults; invalid values fail', () => {
  const site = JSON.parse(readFileSync(path.join(process.cwd(), 'content', 'site.json'), 'utf8'));
  const parsed = validateSite(site, 'content/site.json');
  assert.deepEqual(parsed.seasonal, { snow: true, christmasLogo: true });
  assert.ok(parsed.help.steps.length >= 3);
  assert.ok(parsed.help.faq.length >= 5);

  const off = validateSite({ ...site, seasonal: { snow: false, christmasLogo: false } }, 'test');
  assert.deepEqual(off.seasonal, { snow: false, christmasLogo: false });

  const defaults = validateSite({ ...site, seasonal: undefined, help: undefined }, 'test');
  assert.deepEqual(defaults.seasonal, { snow: true, christmasLogo: true });
  assert.ok(defaults.help.faq.length > 0);

  assert.throws(() => validateSite({ ...site, seasonal: { snow: 'yes' } }, 'test'), /seasonal\.snow/);
  assert.throws(() => validateSite({ ...site, help: { ...site.help, faq: [] } }, 'test'), /help\.faq/);
  assert.throws(
    () => validateSite({ ...site, help: { ...site.help, steps: [{ title: '', body: 'x' }] } }, 'test'),
    /help\.steps\[0\]\.title/,
  );
});

test('validateArticle: valid guide, optional fields, rejects bad blocks', () => {
  const base = {
    slug: 'test-guide',
    title: 'Test Guide',
    excerpt: 'Short summary.',
    publishedAt: '2026-12-10T09:00:00.000Z',
    body: [{ _type: 'block', _key: 'a', style: 'normal', children: [{ _type: 'span', text: 'Hello', marks: [] }], markDefs: [] }],
  };
  const ok = validateArticle(base, 'test');
  assert.equal(ok.slug, 'test-guide');
  assert.equal(ok.category, undefined);
  assert.equal(ok.cover, undefined);

  const withOptional = validateArticle(
    {
      ...base,
      category: 'decal',
      cover: { src: 'https://cdn.sanity.io/x.jpg', alt: 'Cover', width: 1200, height: 630 },
      keywords: ['decal', 'guide'],
      seoTitle: 'SEO',
    },
    'test',
  );
  assert.equal(withOptional.category, 'decal');
  assert.equal(withOptional.cover?.alt, 'Cover');
  assert.deepEqual(withOptional.keywords, ['decal', 'guide']);

  assert.throws(() => validateArticle({ ...base, body: [] }, 'test'), /body/);
  assert.throws(() => validateArticle({ ...base, body: ['text'] }, 'test'), /body\[0\]/);
  assert.throws(() => validateArticle({ ...base, category: 'shoes' }, 'test'), /category/);
  assert.throws(() => validateArticle({ ...base, publishedAt: 'nope' }, 'test'), /publishedAt/);
  assert.throws(() => validateArticle({ ...base, cover: { src: '/x.jpg', alt: '' } }, 'test'), /cover\.alt/);
});

test('validateBuild: requires title, builder, caption, image and date', () => {
  const base = {
    title: 'Skyline build',
    builderName: 'Rani',
    caption: 'Finished with Snithwork64 decals.',
    publishedAt: '2026-12-20T09:00:00.000Z',
    images: [{ src: 'https://cdn.sanity.io/x.jpg', alt: 'Rear quarter' }],
  };
  const ok = validateBuild({ ...base, id: 'build-1', instagramUrl: 'https://instagram.com/x' }, 'test');
  assert.equal(ok.id, 'build-1');
  assert.equal(ok.instagramUrl, 'https://instagram.com/x');
  assert.equal(ok.images.length, 1);

  assert.throws(() => validateBuild({ ...base, title: ' ' }, 'test'), /title/);
  assert.throws(() => validateBuild({ ...base, images: [] }, 'test'), /images/);
  assert.throws(() => validateBuild({ ...base, instagramUrl: 'instagram.com/x' }, 'test'), /instagramUrl/);
  assert.throws(() => validateBuild({ ...base, publishedAt: 'today' }, 'test'), /publishedAt/);
});

test('local content: articles and site help pass validation', () => {
  const root = process.cwd();
  const site = JSON.parse(readFileSync(path.join(root, 'content', 'site.json'), 'utf8'));
  const help = validateSite(site, 'content/site.json').help;
  assert.equal(help.steps.length, 4);
  assert.equal(help.faq.length, 6);

  const dir = path.join(root, 'content', 'articles');
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 3);
  for (const file of files) {
    const raw = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
    const a = validateArticle(raw, `content/articles/${file}`);
    assert.equal(a.slug, file.replace(/\.json$/, ''));
    assert.ok(a.body.length > 0);
  }
});
