import { getProducts } from '@/lib/content';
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

export async function GET() {
  const products = await getProducts();
  const now = new Date();
  const entries: string[] = [];

  entries.push(
    [
      '  <url>',
      `    <loc>${escapeXml(`${baseUrl}/`)}</loc>`,
      `    <lastmod>${now.toISOString()}</lastmod>`,
      '    <changefreq>daily</changefreq>',
      '    <priority>1.0</priority>',
      '    <image:image>',
      `      <image:loc>${escapeXml(`${baseUrl}/brand/og-card.png`)}</image:loc>`,
      '      <image:title>Snithwork64 catalog</image:title>',
      '    </image:image>',
      '  </url>',
    ].join('\n'),
  );

  for (const product of products) {
    const loc = `${baseUrl}/products/${product.slug}`;
    const images = product.images
      .slice(0, 5)
      .map((image) =>
        [
          '    <image:image>',
          `      <image:loc>${escapeXml(absoluteUrl(image.src))}</image:loc>`,
          `      <image:title>${escapeXml(product.name)}</image:title>`,
          `      <image:caption>${escapeXml(image.alt)}</image:caption>`,
          '    </image:image>',
        ].join('\n'),
      )
      .join('\n');

    entries.push(
      [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${toIso(product.updatedAt ?? product.createdAt, now)}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.8</priority>',
        images,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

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
