import type { Category, CategorySlug } from './types.ts';

export const CATEGORIES: Category[] = [
  {
    slug: 'part',
    label: 'Part',
    plural: 'Parts',
    path: '/parts',
    seoTitle: 'Diecast Parts',
    description:
      'Diecast parts and detail upgrades from Snithwork64: wheels, body details, and accessories for scale builds. Order on WhatsApp.',
    intro:
      'Parts and detail upgrades for diecast builds. Every listing shows photos, status, price in IDR, and a direct WhatsApp order line.',
  },
  {
    slug: 'accessories',
    label: 'Accessories',
    plural: 'Accessories',
    path: '/accessories',
    seoTitle: 'Diecast Accessories',
    description:
      'Diecast accessories from Snithwork64: display pieces, add-ons, and finishing parts for scale models. Message us on WhatsApp to order.',
    intro:
      'Accessories and add-ons to finish a build or display. Check each product page for photos, availability, and ordering details.',
  },
  {
    slug: 'decal',
    label: 'Decal',
    plural: 'Decals',
    path: '/decals',
    seoTitle: 'Diecast Decals & Waterslide Decals',
    description:
      'Diecast decals and waterslide decal sheets from Snithwork64: livery, sponsor, and detail markings for scale models. Order via WhatsApp.',
    intro:
      'Waterslide and foil decal sheets for scale models. Each product page lists the artwork included, scale notes, and how to order on WhatsApp.',
  },
  {
    slug: 'figure',
    label: 'Figure',
    plural: 'Figures',
    path: '/figures',
    seoTitle: 'Diecast Figures',
    description:
      'Diecast figures and scale companion pieces from Snithwork64. Browse photos, details, and order directly on WhatsApp.',
    intro:
      'Figures and scale companion pieces for diecast displays. Open any listing for photos, status, and WhatsApp ordering.',
  },
];

export const CATEGORY_BY_SLUG: Record<CategorySlug, Category> = {
  part: CATEGORIES[0],
  accessories: CATEGORIES[1],
  decal: CATEGORIES[2],
  figure: CATEGORIES[3],
};

/** Landing page path segment (for example "parts") to category. */
export const CATEGORY_BY_LANDING_SLUG: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((category) => [category.path.slice(1), category]),
);

export function isCategorySlug(value: unknown): value is CategorySlug {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CATEGORY_BY_SLUG, value);
}
