import type { Metadata } from 'next';
import type { SiteSeo } from './types.ts';

export const DEFAULT_SEO: SiteSeo = {
  title: 'Snithwork64 | Diecast Parts, Accessories, Decals & Figures',
  description:
    'Snithwork64: diecast parts, accessories, decals, and figures. Browse product photos, specs, and order directly on WhatsApp.',
  keywords: [
    'Snithwork64',
    'Snithwork 64',
    'diecast parts',
    'diecast accessories',
    'diecast decals',
    'waterslide decals',
    'diecast figures',
    '1:64 parts',
    '1:64 decals',
  ],
};

export const SEO_KEYS: (keyof SiteSeo)[] = ['title', 'description', 'keywords'];

export const INDEXABLE_ROBOTS: NonNullable<Metadata['robots']> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export function siteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://snithwork64.vercel.app').replace(/\/+$/, '');
}
