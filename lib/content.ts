import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { draftMode } from 'next/headers';
import { stegaClean } from '@sanity/client/stega';
import type { Build, Guide, HeroSlide, Product, SiteSettings, ThemePalette } from './types.ts';
import { CATEGORY_SLUGS } from './types.ts';
import { validateArticle, validateBuild, validateProduct, validateSite } from './validate.ts';
import { THEME_KEYS, isHexColor } from './theme.ts';
import { COPY_KEYS } from './copy.ts';
import { SEO_KEYS } from './seo.ts';
import { normalizeWhatsAppNumber } from './whatsapp.ts';
import { sanityEnv } from '@/sanity/env';
import { sanityClient } from '@/sanity/lib/client';
import { ARTICLES_QUERY, BUILDS_QUERY, SITE_SETTINGS_QUERY, PRODUCTS_QUERY } from '@/sanity/queries';

async function isDraftPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

async function readClient() {
  if ((await isDraftPreview()) && process.env.SANITY_API_READ_TOKEN) {
    return sanityClient.withConfig({
      token: process.env.SANITY_API_READ_TOKEN,
      perspective: 'drafts',
      useCdn: false,
      stega: { enabled: true, studioUrl: '/studio' },
    });
  }
  return sanityClient;
}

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
        src: stegaClean(s.src) as string,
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
      const value = stegaClean(rawTheme[key]);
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
            .map((entry) => stegaClean(entry))
            .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
            .map((entry) => entry.trim());
          if (cleaned.length > 0) seo.keywords = cleaned;
        }
      } else {
        const value = stegaClean(rawSeo[key]);
        if (nonEmpty(value)) seo[key] = value.trim();
      }
    }
    merged.seo = seo;
  }
  if (typeof doc.contact === 'object' && doc.contact !== null) {
    const rawContact = doc.contact as Record<string, unknown>;
    const contact = { ...local.contact };
    const number = normalizeWhatsAppNumber(stegaClean(rawContact.whatsappNumber));
    if (number) contact.whatsappNumber = number;
    for (const key of ['facebook', 'instagram', 'tiktok', 'shopee'] as const) {
      const value = stegaClean(rawContact[key]);
      if (typeof value === 'string' && /^https?:\/\//.test(value.trim())) contact[key] = value.trim();
    }
    merged.contact = contact;
  }
  if ('currencySecondary' in doc) {
    merged.currency = {
      base: 'IDR',
      secondary: stegaClean(doc.currencySecondary) === 'USD' ? 'USD' : null,
    };
  }
  if (typeof doc.seasonal === 'object' && doc.seasonal !== null) {
    const rawSeasonal = doc.seasonal as Record<string, unknown>;
    merged.seasonal = {
      snow: typeof rawSeasonal.snow === 'boolean' ? rawSeasonal.snow : local.seasonal.snow,
      christmasLogo:
        typeof rawSeasonal.christmasLogo === 'boolean'
          ? rawSeasonal.christmasLogo
          : local.seasonal.christmasLogo,
    };
  }
  if (typeof doc.help === 'object' && doc.help !== null) {
    const rawHelp = doc.help as Record<string, unknown>;
    const help = {
      intro: nonEmpty(rawHelp.intro) ? rawHelp.intro.trim() : local.help.intro,
      shippingNote: nonEmpty(rawHelp.shippingNote)
        ? rawHelp.shippingNote.trim()
        : local.help.shippingNote,
      steps: local.help.steps,
      paymentMethods: local.help.paymentMethods,
      faq: local.help.faq,
    };
    if (Array.isArray(rawHelp.steps) && rawHelp.steps.length > 0) {
      const steps = rawHelp.steps
        .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
        .filter((entry) => nonEmpty(entry.title) && nonEmpty(entry.body))
        .map((entry) => ({
          title: (entry.title as string).trim(),
          body: (entry.body as string).trim(),
        }));
      if (steps.length > 0) help.steps = steps;
    }
    if (Array.isArray(rawHelp.paymentMethods) && rawHelp.paymentMethods.length > 0) {
      const methods = rawHelp.paymentMethods
        .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
        .filter((entry) => nonEmpty(entry.label) && nonEmpty(entry.note))
        .map((entry) => ({
          label: (entry.label as string).trim(),
          note: (entry.note as string).trim(),
        }));
      if (methods.length > 0) help.paymentMethods = methods;
    }
    if (Array.isArray(rawHelp.faq) && rawHelp.faq.length > 0) {
      const faq = rawHelp.faq
        .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
        .filter((entry) => nonEmpty(entry.question) && nonEmpty(entry.answer))
        .map((entry) => ({
          question: (entry.question as string).trim(),
          answer: (entry.answer as string).trim(),
        }));
      if (faq.length > 0) help.faq = faq;
    }
    merged.help = help;
  }

  return validateSite(merged, 'sanity:siteSettings');
}

function mapSanityProducts(raw: unknown): Product[] {
  const docs = Array.isArray(raw) ? raw : [];
  return docs.map((doc) => {
    const entry =
      typeof doc === 'object' && doc !== null ? (doc as Record<string, unknown>) : {};
    const id = entry._id ?? entry.slug ?? 'unknown';
    const clean = (value: unknown) =>
      typeof value === 'string' ? stegaClean(value) : value;
    const images = Array.isArray(entry.images)
      ? entry.images.map((image) => {
          if (typeof image !== 'object' || image === null) return image;
          const item = image as Record<string, unknown>;
          return { ...item, src: clean(item.src) };
        })
      : entry.images;
    const keywords = Array.isArray(entry.keywords)
      ? entry.keywords.map((keyword) => clean(keyword))
      : entry.keywords;
    const normalized: Record<string, unknown> = {
      ...entry,
      slug: clean(entry.slug),
      category: clean(entry.category),
      status: clean(entry.status),
      scale: clean(entry.scale),
      images,
      description: Array.isArray(entry.description) ? entry.description : [],
      waMessage: clean(entry.waMessage),
      createdAt: clean(entry.createdAt),
      updatedAt: clean(entry.updatedAt),
      seoTitle: clean(entry.seoTitle),
      seoDescription: clean(entry.seoDescription),
      keywords,
      shopeeUrl: clean(entry.shopeeUrl),
      tokopediaUrl: clean(entry.tokopediaUrl),
      tiktokShopUrl: clean(entry.tiktokShopUrl),
    };
    return validateProduct(normalized, `sanity:product:${String(id)}`);
  });
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const local = await readLocalSite();
  if (!sanityEnv.hasConfig) return local;
  try {
    const client = await readClient();
    const raw = await client.fetch(SITE_SETTINGS_QUERY);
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
      const client = await readClient();
      const raw = await client.fetch(PRODUCTS_QUERY);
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

function mapSanityArticles(raw: unknown): Guide[] {
  const docs = Array.isArray(raw) ? raw : [];
  return docs.map((doc) => {
    const entry = typeof doc === 'object' && doc !== null ? (doc as Record<string, unknown>) : {};
    const id = entry._id ?? entry.slug ?? 'unknown';
    const normalized: Record<string, unknown> = {
      slug: stegaClean(entry.slug),
      title: entry.title,
      excerpt: entry.excerpt,
      publishedAt: stegaClean(entry.publishedAt),
      body: entry.body,
      updatedAt: stegaClean(entry.updatedAt),
      seoTitle: stegaClean(entry.seoTitle),
      seoDescription: stegaClean(entry.seoDescription),
      keywords: Array.isArray(entry.keywords)
        ? entry.keywords.map((keyword) => stegaClean(keyword))
        : entry.keywords,
    };
    if (typeof entry.category === 'string' && entry.category.length > 0) {
      normalized.category = stegaClean(entry.category);
    }
    if (typeof entry.coverSrc === 'string' && entry.coverSrc.length > 0) {
      normalized.cover = {
        src: stegaClean(entry.coverSrc),
        alt: entry.coverAlt,
        width: entry.coverWidth,
        height: entry.coverHeight,
      };
    }
    return validateArticle(normalized, `sanity:article:${String(id)}`);
  });
}

async function readLocalArticles(): Promise<Guide[]> {
  const dir = path.join(CONTENT_DIR, 'articles');
  let files: string[];
  try {
    files = (await readdir(dir)).filter((name) => name.endsWith('.json')).sort();
  } catch {
    return [];
  }
  const articles: Guide[] = [];
  for (const file of files) {
    articles.push(validateArticle(await readJson(path.join(dir, file)), `content/articles/${file}`));
  }
  articles.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return articles;
}

export async function getArticles(): Promise<Guide[]> {
  if (sanityEnv.hasConfig) {
    try {
      const client = await readClient();
      const raw = await client.fetch(ARTICLES_QUERY);
      const articles = mapSanityArticles(raw);
      if (articles.length > 0) return articles;
    } catch (error) {
      console.warn(`[content] Sanity articles failed, using local content: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return readLocalArticles();
}

export async function getArticle(slug: string): Promise<Guide | null> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

function mapSanityBuilds(raw: unknown): Build[] {
  const docs = Array.isArray(raw) ? raw : [];
  const builds: Build[] = [];
  for (const doc of docs) {
    if (typeof doc !== 'object' || doc === null) continue;
    const entry = doc as Record<string, unknown>;
    const clean = (value: unknown) =>
      typeof value === 'string' ? stegaClean(value) : value;
    const images = Array.isArray(entry.images)
      ? entry.images.map((image) => {
          if (typeof image !== 'object' || image === null) return image;
          const item = image as Record<string, unknown>;
          return { ...item, src: clean(item.src) };
        })
      : entry.images;
    const normalized = {
      ...entry,
      id: entry._id,
      instagramUrl: clean(entry.instagramUrl),
      publishedAt: clean(entry.publishedAt),
      images,
    };
    try {
      builds.push(validateBuild(normalized, `sanity:build:${String(entry._id ?? 'unknown')}`));
    } catch (error) {
      console.warn(`[content] Skipping invalid Sanity build: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return builds;
}

export async function getBuilds(): Promise<Build[]> {
  if (!sanityEnv.hasConfig) return [];
  try {
    const client = await readClient();
    const raw = await client.fetch(BUILDS_QUERY);
    return mapSanityBuilds(raw);
  } catch (error) {
    console.warn(`[content] Sanity builds failed: ${error instanceof Error ? error.message : String(error)}`);
    return [];
  }
}
