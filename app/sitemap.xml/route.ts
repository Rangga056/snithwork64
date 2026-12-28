import { CATEGORIES } from '@/lib/categories';
import { getArticles, getBuilds, getProducts } from '@/lib/content';
import { siteBaseUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const baseUrl = siteBaseUrl();

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIso(value: string | null | undefined, fallback: Date): string {
  if (!value) return fallback.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback.toISOString() : parsed.toISOString();
}

function absoluteUrl(src: string): string {
  return src.startsWith('http') ? src : `${baseUrl}${src.startsWith('/') ? '' : '/'}${src}`;
}

interface SitemapImage {
  loc: string;
  title?: string;
  caption?: string;
}

function urlEntry(options: {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
  images?: SitemapImage[];
}): string {
  const lines = [
    '  <url>',
    `    <loc>${escapeXml(options.loc)}</loc>`,
    `    <lastmod>${options.lastmod}</lastmod>`,
    `    <changefreq>${options.changefreq}</changefreq>`,
    `    <priority>${options.priority}</priority>`,
  ];
  for (const image of options.images ?? []) {
    lines.push('    <image:image>');
    lines.push(`      <image:loc>${escapeXml(image.loc)}</image:loc>`);
    if (image.title) lines.push(`      <image:title>${escapeXml(image.title)}</image:title>`);
    if (image.caption) lines.push(`      <image:caption>${escapeXml(image.caption)}</image:caption>`);
    lines.push('    </image:image>');
  }
  lines.push('  </url>');
  return lines.join('\n');
}

export async function GET() {
  const [products, articles, builds] = await Promise.all([
    getProducts(),
    getArticles(),
    getBuilds(),
  ]);
  const now = new Date();
  const nowIso = now.toISOString();
  const entries: string[] = [];

  entries.push(
    urlEntry({
      loc: `${baseUrl}/`,
      lastmod: nowIso,
      changefreq: 'daily',
      priority: '1.0',
      images: [{ loc: `${baseUrl}/brand/og-card.png`, title: 'Snithwork64 catalog' }],
    }),
  );

  for (const category of CATEGORIES) {
    entries.push(
      urlEntry({
        loc: `${baseUrl}${category.path}`,
        lastmod: nowIso,
        changefreq: 'weekly',
        priority: '0.7',
      }),
    );
  }

  for (const product of products) {
    entries.push(
      urlEntry({
        loc: `${baseUrl}/products/${product.slug}`,
        lastmod: toIso(product.updatedAt ?? product.createdAt, now),
        changefreq: 'weekly',
        priority: '0.8',
        images: product.images.slice(0, 5).map((image) => ({
          loc: absoluteUrl(image.src),
          title: product.name,
          caption: image.alt,
        })),
      }),
    );
  }

  entries.push(
    urlEntry({
      loc: `${baseUrl}/guides`,
      lastmod: nowIso,
      changefreq: 'weekly',
      priority: '0.7',
    }),
  );

  for (const article of articles) {
    entries.push(
      urlEntry({
        loc: `${baseUrl}/guides/${article.slug}`,
        lastmod: toIso(article.updatedAt ?? article.publishedAt, now),
        changefreq: 'monthly',
        priority: '0.6',
        images: article.cover
          ? [{ loc: absoluteUrl(article.cover.src), title: article.title, caption: article.cover.alt }]
          : undefined,
      }),
    );
  }

  entries.push(
    urlEntry({
      loc: `${baseUrl}/how-to-order`,
      lastmod: nowIso,
      changefreq: 'monthly',
      priority: '0.6',
    }),
  );

  entries.push(
    urlEntry({
      loc: `${baseUrl}/built`,
      lastmod: toIso(builds[0]?.publishedAt, now),
      changefreq: 'weekly',
      priority: '0.6',
      images: builds[0]?.images[0]
        ? [{ loc: absoluteUrl(builds[0].images[0].src), title: builds[0].title }]
        : undefined,
    }),
  );

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
