import type { Category, CategorySlug } from './types';

export const CATEGORIES: Category[] = [
  { slug: 'part', label: 'Part', plural: 'Parts' },
  { slug: 'accessories', label: 'Accessories', plural: 'Accessories' },
  { slug: 'decal', label: 'Decal', plural: 'Decals' },
  { slug: 'figure', label: 'Figure', plural: 'Figures' },
];

export const CATEGORY_BY_SLUG: Record<CategorySlug, Category> = {
  part: CATEGORIES[0],
  accessories: CATEGORIES[1],
  decal: CATEGORIES[2],
  figure: CATEGORIES[3],
};

export function isCategorySlug(value: unknown): value is CategorySlug {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CATEGORY_BY_SLUG, value);
}
