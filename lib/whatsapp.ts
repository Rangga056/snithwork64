import type { Product } from './types.ts';
import { formatIdr } from './currency.ts';

export const WHATSAPP_NUMBER = '6285878698151';

type WaProduct = Pick<Product, 'name' | 'priceIdr' | 'status' | 'waMessage'>;

/** Digits with country code; accepts +, spaces, dashes and converts a leading 0 to 62. */
export function normalizeWhatsAppNumber(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

function resolveNumber(phone?: string): string {
  return normalizeWhatsAppNumber(phone) ?? WHATSAPP_NUMBER;
}

export function waHref(phone?: string): string {
  return `https://wa.me/${resolveNumber(phone)}`;
}

export function waLink(text: string, phone?: string): string {
  return `${waHref(phone)}?text=${encodeURIComponent(text)}`;
}

export function productMessage(product: WaProduct, productUrl: string): string {
  if (typeof product.waMessage === 'string' && product.waMessage.trim().length > 0) {
    return product.waMessage.trim();
  }
  const { name, status } = product;
  if (status === 'ready' || status === 'preorder') {
    const price = product.priceIdr === null ? '' : ` (${formatIdr(product.priceIdr)})`;
    return `Hi snithwork64! I'd like to order ${name}${price}. Link: ${productUrl}`;
  }
  if (status === 'coming_soon') {
    return `Hi snithwork64, please notify me when ${name} is available. Link: ${productUrl}`;
  }
  return `Hi snithwork64, is ${name} available again? Link: ${productUrl}`;
}

export function askMessage(product: Pick<Product, 'name'>, productUrl: string): string {
  return `Hi snithwork64, I have a question about ${product.name}. Link: ${productUrl}`;
}
