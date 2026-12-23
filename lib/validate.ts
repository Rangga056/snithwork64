import type { HeroSlide, NavItem, Product, ProductImage, ProductStatus, SiteSettings } from './types.ts';
import { PRODUCT_STATUSES } from './types.ts';
import { isCategorySlug } from './categories.ts';

type Dict = Record<string, unknown>;

function isObject(value: unknown): value is Dict {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(kind: string, source: string, message: string): never {
  throw new Error(`Invalid ${kind} (${source}): ${message}`);
}

function nonEmptyString(value: unknown, kind: string, source: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    fail(kind, source, `${field} must be a non-empty string`);
  }
  return value.trim();
}

function optionalDim(value: unknown, kind: string, source: string, field: string): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    fail(kind, source, `${field} must be a positive number when present`);
  }
  return value;
}

function validateImages(raw: unknown, source: string): ProductImage[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    fail('product', source, 'images must be an array with at least 1 entry');
  }
  return raw.map((entry, i) => {
    if (!isObject(entry)) fail('product', source, `images[${i}] must be an object`);
    const src = nonEmptyString(entry.src, 'product', source, `images[${i}].src`);
    const alt = nonEmptyString(entry.alt, 'product', source, `images[${i}].alt`);
    const image: ProductImage = { src, alt };
    const width = optionalDim(entry.width, 'product', source, `images[${i}].width`);
    const height = optionalDim(entry.height, 'product', source, `images[${i}].height`);
    if (width !== undefined) image.width = width;
    if (height !== undefined) image.height = height;
    return image;
  });
}

export function validateProduct(raw: unknown, source: string): Product {
  if (!isObject(raw)) fail('product', source, 'entry must be an object');

  const slug = nonEmptyString(raw.slug, 'product', source, 'slug');
  const name = nonEmptyString(raw.name, 'product', source, 'name');

  if (!isCategorySlug(raw.category)) {
    fail('product', source, `category must be one of part, accessories, decal, figure (got ${JSON.stringify(raw.category)})`);
  }
  const category = raw.category;

  if (typeof raw.status !== 'string' || !(PRODUCT_STATUSES as readonly string[]).includes(raw.status)) {
    fail('product', source, `status must be one of ${PRODUCT_STATUSES.join(', ')} (got ${JSON.stringify(raw.status)})`);
  }
  const status = raw.status as ProductStatus;

  let priceIdr: number | null;
  const rawPrice = raw.priceIdr;
  if (rawPrice === undefined || rawPrice === null || rawPrice === 0) {
    if (status !== 'coming_soon') {
      fail('product', source, `priceIdr is required and must be a positive integer when status is ${status}`);
    }
    priceIdr = null;
  } else if (typeof rawPrice !== 'number' || !Number.isInteger(rawPrice) || rawPrice < 0) {
    fail('product', source, `priceIdr must be a positive integer or null (got ${JSON.stringify(rawPrice)})`);
  } else {
    priceIdr = rawPrice;
  }

  if (!Array.isArray(raw.description)) {
    fail('product', source, 'description must be an array of strings');
  }
  const description = raw.description.map((line, i) => {
    if (typeof line !== 'string' || line.trim().length === 0) {
      fail('product', source, `description[${i}] must be a non-empty string`);
    }
    return line.trim();
  });

  if (raw.recommended !== undefined && raw.recommended !== null && typeof raw.recommended !== 'boolean') {
    fail('product', source, 'recommended must be a boolean');
  }
  const recommended = raw.recommended === true;

  let waMessage: string | null = null;
  if (raw.waMessage !== undefined && raw.waMessage !== null) {
    if (typeof raw.waMessage !== 'string') fail('product', source, 'waMessage must be a string or null');
    const trimmed = raw.waMessage.trim();
    waMessage = trimmed.length > 0 ? trimmed : null;
  }

  let scale: string | null = null;
  if (raw.scale !== undefined && raw.scale !== null) {
    if (typeof raw.scale !== 'string') fail('product', source, 'scale must be a string or null');
    const trimmed = raw.scale.trim();
    scale = trimmed.length > 0 ? trimmed : null;
  }

  return {
    slug,
    name,
    category,
    priceIdr,
    scale,
    status,
    images: validateImages(raw.images, source),
    description,
    recommended,
    waMessage,
  };
}

function validateHeroSlides(raw: unknown, source: string): HeroSlide[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    fail('site', source, 'heroSlides must be an array with at least 1 entry');
  }
  return raw.map((entry, i) => {
    if (!isObject(entry)) fail('site', source, `heroSlides[${i}] must be an object`);
    const src = nonEmptyString(entry.src, 'site', source, `heroSlides[${i}].src`);
    const alt = nonEmptyString(entry.alt, 'site', source, `heroSlides[${i}].alt`);
    if (typeof entry.caption !== 'string') fail('site', source, `heroSlides[${i}].caption must be a string`);
    const slide: HeroSlide = { src, alt, caption: entry.caption.trim() };
    const width = optionalDim(entry.width, 'site', source, `heroSlides[${i}].width`);
    const height = optionalDim(entry.height, 'site', source, `heroSlides[${i}].height`);
    if (width !== undefined) slide.width = width;
    if (height !== undefined) slide.height = height;
    const focal = entry.focalPoint;
    if (focal !== undefined && focal !== null) {
      if (
        !isObject(focal) ||
        typeof focal.x !== 'number' ||
        typeof focal.y !== 'number' ||
        focal.x < 0 ||
        focal.x > 1 ||
        focal.y < 0 ||
        focal.y > 1
      ) {
        fail('site', source, `heroSlides[${i}].focalPoint must be { x, y } between 0 and 1`);
      }
      slide.focalPoint = { x: focal.x, y: focal.y };
    }
    return slide;
  });
}

function validateNav(raw: unknown, source: string): NavItem[] {
  if (!Array.isArray(raw)) fail('site', source, 'nav must be an array');
  return raw.map((entry, i) => {
    if (!isObject(entry)) fail('site', source, `nav[${i}] must be an object`);
    return {
      label: nonEmptyString(entry.label, 'site', source, `nav[${i}].label`),
      href: nonEmptyString(entry.href, 'site', source, `nav[${i}].href`),
    };
  });
}

export function validateSite(raw: unknown, source: string): SiteSettings {
  if (!isObject(raw)) fail('site', source, 'entry must be an object');

  const brandName = nonEmptyString(raw.brandName, 'site', source, 'brandName');
  if (typeof raw.tagline !== 'string') fail('site', source, 'tagline must be a string');
  const nav = validateNav(raw.nav, source);

  if (!Array.isArray(raw.marqueeTexts) || raw.marqueeTexts.length === 0) {
    fail('site', source, 'marqueeTexts must be a non-empty array of strings');
  }
  const marqueeTexts = raw.marqueeTexts.map((line, i) =>
    nonEmptyString(line, 'site', source, `marqueeTexts[${i}]`),
  );

  const heroHeadline = nonEmptyString(raw.heroHeadline, 'site', source, 'heroHeadline');
  const heroSubheadline = nonEmptyString(raw.heroSubheadline, 'site', source, 'heroSubheadline');
  const heroSlides = validateHeroSlides(raw.heroSlides, source);

  if (!isObject(raw.currency)) fail('site', source, 'currency must be an object');
  if (raw.currency.base !== 'IDR') fail('site', source, "currency.base must be 'IDR'");
  const secondary = raw.currency.secondary;
  if (secondary !== undefined && secondary !== null && secondary !== 'USD') {
    fail('site', source, "currency.secondary must be 'USD' or null");
  }

  if (!isObject(raw.contact)) fail('site', source, 'contact must be an object');
  const contactFields = ['whatsapp', 'facebook', 'instagram', 'tiktok', 'shopee'] as const;
  const contact = {} as SiteSettings['contact'];
  for (const key of contactFields) {
    const url = nonEmptyString(raw.contact[key], 'site', source, `contact.${key}`);
    if (!/^https?:\/\//.test(url)) fail('site', source, `contact.${key} must be an http(s) URL`);
    contact[key] = url;
  }

  if (typeof raw.footerText !== 'string') fail('site', source, 'footerText must be a string');

  return {
    brandName,
    tagline: raw.tagline,
    nav,
    marqueeTexts,
    heroHeadline,
    heroSubheadline,
    heroSlides,
    currency: { base: 'IDR', secondary: secondary === 'USD' ? 'USD' : null },
    contact,
    footerText: raw.footerText,
  };
}
