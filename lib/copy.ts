import type { SiteCopy } from './types.ts';

export const DEFAULT_COPY: SiteCopy = {
  heroEyebrow: 'Part · Accessories · Decal · Figure',
  heroPrimaryCta: 'Browse products',
  heroSecondaryCta: 'Chat on WhatsApp',
  heroNote: 'Orders and product questions are handled through WhatsApp.',
  catalogEyebrow: 'Catalog',
  catalogTitle: 'Parts, accessories, decals, and figures.',
  catalogIntro:
    'Browse by category. Open any product for photos, specs, and a WhatsApp order line.',
  contactEyebrow: 'Contact',
  contactTitle: 'Ask about any part, decal, or figure.',
  contactBody:
    'Send us the product name or what you are looking for. We reply on WhatsApp with availability and pricing, and you can also find us on our other channels.',
  contactCta: 'Chat on WhatsApp',
};

export const COPY_KEYS: (keyof SiteCopy)[] = [
  'heroEyebrow',
  'heroPrimaryCta',
  'heroSecondaryCta',
  'heroNote',
  'catalogEyebrow',
  'catalogTitle',
  'catalogIntro',
  'contactEyebrow',
  'contactTitle',
  'contactBody',
  'contactCta',
];
