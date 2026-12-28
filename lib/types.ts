export const CATEGORY_SLUGS = ['part', 'accessories', 'decal', 'figure'] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const PRODUCT_STATUSES = ['coming_soon', 'ready', 'preorder', 'sold'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface Category {
  slug: CategorySlug;
  label: string;
  plural: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  category: CategorySlug;
  priceIdr: number | null;
  scale: string | null;
  status: ProductStatus;
  images: ProductImage[];
  description: string[];
  /** Optional key–value specs edited in Sanity Studio. */
  specs?: ProductSpec[];
  recommended: boolean;
  waMessage: string | null;
  /** ISO timestamp; Sanity maps this from the document's _createdAt. */
  createdAt?: string | null;
  /** ISO timestamp of the last Sanity edit; mapped from _updatedAt. */
  updatedAt?: string | null;
  /** Optional SEO overrides set in Sanity Studio. */
  seoTitle?: string | null;
  seoDescription?: string | null;
  keywords?: string[];
}

export interface HeroSlide {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
  /** Optional focal point (0..1) from a CMS hotspot, used for object-position. */
  focalPoint?: { x: number; y: number };
}

export interface NavItem {
  label: string;
  href: string;
}

export interface ThemePalette {
  primary: string;
  secondary: string;
  accent: string;
}

export interface SiteCopy {
  heroEyebrow: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroNote: string;
  catalogEyebrow: string;
  catalogTitle: string;
  catalogIntro: string;
  contactEyebrow: string;
  contactTitle: string;
  contactBody: string;
  contactCta: string;
}

export interface SiteSeo {
  title: string;
  description: string;
  keywords: string[];
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  nav: NavItem[];
  marqueeTexts: string[];
  heroHeadline: string;
  heroSubheadline: string;
  heroSlides: HeroSlide[];
  theme: ThemePalette;
  copy: SiteCopy;
  seo: SiteSeo;
  currency: {
    base: 'IDR';
    secondary: 'USD' | null;
  };
  contact: {
    whatsappNumber: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    shopee: string;
  };
  footerText: string;
}

export interface UsdRate {
  rate: number;
  updatedAt: string | null;
}
