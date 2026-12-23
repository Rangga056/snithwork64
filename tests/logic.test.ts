import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Product } from '../lib/types.ts';
import { getSimilar, getRecommended } from '../lib/recommend.ts';
import { WHATSAPP_NUMBER, waLink, productMessage, askMessage } from '../lib/whatsapp.ts';
import { formatIdr, usdValue, formatUsdApprox, formatRateDate } from '../lib/currency.ts';
import { validateProduct, validateSite } from '../lib/validate.ts';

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
  const text = "Hi snithwork64! I'd like Part 01 (Rp 149.000) & more? #1";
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
    `Hi snithwork64! I'd like to order Part 01 (Rp 149.000). Link: ${url}`,
  );
  assert.equal(
    productMessage({ ...base, status: 'preorder' }, url),
    `Hi snithwork64! I'd like to order Part 01 (Rp 149.000). Link: ${url}`,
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
  assert.equal(formatIdr(149000), 'Rp 149.000');
  assert.equal(formatIdr(1250000), 'Rp 1.250.000');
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
  assert.throws(() => validateSite({ ...site, contact: { ...site.contact, whatsapp: '' } }, 'content/site.json'), /contact/);
});
