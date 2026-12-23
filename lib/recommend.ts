import type { Product } from './types.ts';

export function getSimilar(products: Product[], current: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.category === current.category && p.slug !== current.slug)
    .slice(0, limit);
}

export function getRecommended(
  products: Product[],
  current: Product,
  excludeSlugs: string[] = [],
  limit = 4,
): Product[] {
  const excluded = new Set<string>([current.slug, ...excludeSlugs]);
  const seen = new Set<string>();
  const candidates: Product[] = [];
  for (const p of products) {
    if (excluded.has(p.slug) || seen.has(p.slug)) continue;
    seen.add(p.slug);
    candidates.push(p);
  }

  const picked: Product[] = [];
  const pickedSlugs = new Set<string>();
  const take = (p: Product) => {
    if (picked.length >= limit || pickedSlugs.has(p.slug)) return;
    picked.push(p);
    pickedSlugs.add(p.slug);
  };

  for (const p of candidates) {
    if (p.recommended === true) take(p);
  }
  for (const p of candidates) {
    if (p.category !== current.category) take(p);
  }
  for (const p of candidates) {
    take(p);
  }
  return picked;
}
