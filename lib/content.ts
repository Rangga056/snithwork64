import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { HeroSlide, Product, SiteSettings, ThemePalette } from './types.ts';
import { CATEGORY_SLUGS } from './types.ts';
import { validateProduct, validateSite } from './validate.ts';
import { THEME_KEYS, isHexColor } from './theme.ts';
import { COPY_KEYS } from './copy.ts';
import { SEO_KEYS } from './seo.ts';
import { normalizeWhatsAppNumber } from './whatsapp.ts';
import { sanityEnv } from '@/sanity/env';
import { sanityClient } from '@/sanity/lib/client';
import { SITE_SETTINGS_QUERY, PRODUCTS_QUERY } from '@/sanity/queries';

const CONTENT_DIR = path.join(process.cwd(), 'content');

async function readJson(filePath: string): Promise<unknown> {
  const text = await readFile(filePath, 'utf8');
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function readLocalSite(): Promise<SiteSettings> {
  const filePath = path.join(CONTENT_DIR, 'site.json');
  return validateSite(await readJson(filePath), 'content/site.json');
}

async function readLocalProducts(): Promise<Product[]> {
  const dir = path.join(CONTENT_DIR, 'products');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.json')).sort();
  const products: Product[] = [];
  for (const file of files) {
    products.push(validateProduct(await readJson(path.join(dir, file)), `content/products/${file}`));
  }
  const order = (slug: string) => (CATEGORY_SLUGS as readonly string[]).indexOf(slug);
  products.sort((a, b) => {
    const byCategory = order(a.category) - order(b.category);
    if (byCategory !== 0) return byCategory;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });
  return products;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeSlides(raw: unknown): HeroSlide[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
    .map((s) => {
      const slide: HeroSlide = {
        src: s.src as string,
        alt: s.alt as string,
        caption: typeof s.caption === 'string' ? s.caption : '',
      };
      if (typeof s.width === 'number') slide.width = s.width;
      if (typeof s.height === 'number') slide.height = s.height;
      const hotspot = s.hotspot;
      if (typeof hotspot === 'object' && hotspot !== null) {
        const { x, y } = hotspot as Record<string, unknown>;
        if (
          typeof x === 'number' &&
          typeof y === 'number' &&
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          x >= 0 &&
          x <= 1 &&
          y >= 0 &&
          y <= 1
        ) {
          slide.focalPoint = { x, y };
        }
      }
      return slide;
    });
}

function mergeSanitySite(local: SiteSettings, raw: unknown): SiteSettings {
  const doc = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const merged: SiteSettings = {
    ...local,
    nav: local.nav,
    contact: local.contact,
    brandName: local.brandName,
    tagline: local.tagline,
  };

  if (Array.isArray(doc.marqueeTexts) && doc.marqueeTexts.length > 0) {
    merged.marqueeTexts = doc.marqueeTexts as string[];
  }
  if (nonEmpty(doc.heroHeadline)) merged.heroHeadline = doc.heroHeadline.trim();
  if (nonEmpty(doc.heroSubheadline)) merged.heroSubheadline = doc.heroSubheadline.trim();
  if (Array.isArray(doc.heroSlides) && doc.heroSlides.length > 0) {
    merged.heroSlides = normalizeSlides(doc.heroSlides);
  }
  if (nonEmpty(doc.footerText)) merged.footerText = doc.footerText.trim();
  if (typeof doc.theme === 'object' && doc.theme !== null) {
    const rawTheme = doc.theme as Record<string, unknown>;
    const theme: ThemePalette = { ...local.theme };
    for (const key of THEME_KEYS) {
      const value = rawTheme[key];
      if (isHexColor(value)) theme[key] = value.trim().toUpperCase();
    }
    merged.theme = theme;
  }
  if (typeof doc.copy === 'object' && doc.copy !== null) {
    const rawCopy = doc.copy as Record<string, unknown>;
    const copy = { ...local.copy };
    for (const key of COPY_KEYS) {
      if (nonEmpty(rawCopy[key])) copy[key] = rawCopy[key].trim();
    }
    merged.copy = copy;
  }
  if (typeof doc.seo === 'object' && doc.seo !== null) {
    const rawSeo = doc.seo as Record<string, unknown>;
    const seo = { ...local.seo, keywords: [...local.seo.keywords] };
    for (const key of SEO_KEYS) {
      if (key === 'keywords') {
        if (Array.isArray(rawSeo.keywords) && rawSeo.keywords.length > 0) {
          const cleaned = rawSeo.keywords
            .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
            .map((entry) => entry.trim());
          if (cleaned.length > 0) seo.keywords = cleaned;
        }
      } else if (nonEmpty(rawSeo[key])) {
        seo[key] = rawSeo[key].trim();
      }
    }
    merged.seo = seo;
  }
  if (typeof doc.contact === 'object' && doc.contact !== null) {
    const rawContact = doc.contact as Record<string, unknown>;
    const contact = { ...local.contact };
    const number = normalizeWhatsAppNumber(rawContact.whatsappNumber);
    if (number) contact.whatsappNumber = number;
    for (const key of ['facebook', 'instagram', 'tiktok', 'shopee'] as const) {
      const value = rawContact[key];
      if (typeof value === 'string' && /^https?:\/\//.test(value.trim())) contact[key] = value.trim();
    }
    merged.contact = contact;
  }
  if ('currencySecondary' in doc) {
    merged.currency = {
      base: 'IDR',
      secondary: doc.currencySecondary === 'USD' ? 'USD' : null,
    };
  }

  return validateSite(merged, 'sanity:siteSettings');
}

function mapSanityProducts(raw: unknown): Product[] {
  const docs = Array.isArray(raw) ? raw : [];
  return docs.map((doc) => {
    const id =
      typeof doc === 'object' && doc !== null
        ? ((doc as Record<string, unknown>)._id ?? (doc as Record<string, unknown>).slug ?? 'unknown')
        : 'unknown';
    const normalized =
      typeof doc === 'object' && doc !== null
        ? {
            ...(doc as Record<string, unknown>),
            description: Array.isArray((doc as Record<string, unknown>).description)
              ? (doc as Record<string, unknown>).description
              : [],
          }
        : doc;
    return validateProduct(normalized, `sanity:product:${String(id)}`);
  });
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const local = await readLocalSite();
  if (!sanityEnv.hasConfig) return local;
  try {
    const raw = await sanityClient.fetch(SITE_SETTINGS_QUERY);
    if (raw === null || raw === undefined) return local;
    return mergeSanitySite(local, raw);
  } catch (error) {
    console.warn(`[content] Sanity site settings failed, using local content: ${error instanceof Error ? error.message : String(error)}`);
    return local;
  }
}

export async function getProducts(): Promise<Product[]> {
  if (sanityEnv.hasConfig) {
    try {
      const raw = await sanityClient.fetch(PRODUCTS_QUERY);
      const products = mapSanityProducts(raw);
      if (products.length > 0) return products;
    } catch (error) {
      console.warn(`[content] Sanity products failed, using local content: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return readLocalProducts();
}

export async function getProduct(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}
