import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/content';

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://snithwork64.vercel.app').replace(
  /\/+$/,
  '',
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const now = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...products.map((product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: new Date(product.updatedAt ?? product.createdAt ?? now),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
