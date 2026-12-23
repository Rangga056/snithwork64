import type { ProductStatus } from './types';

export const STATUS_LABEL: Record<ProductStatus, string> = {
  coming_soon: 'Coming soon',
  ready: 'Ready',
  preorder: 'Pre-order',
  sold: 'Sold',
};

export const STATUS_DETAIL: Record<ProductStatus, string> = {
  coming_soon: 'Pricing and photos are being added. Ask us to notify you when it lands.',
  ready: 'In stock. Message us on WhatsApp to confirm and order.',
  preorder: 'Available to pre-order. Message us on WhatsApp for the timeline.',
  sold: 'Currently sold out. Ask us on WhatsApp about the next restock.',
};
