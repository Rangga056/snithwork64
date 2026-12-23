import type { Product } from './types.ts';
import { formatIdr } from './currency.ts';

export const WHATSAPP_NUMBER = '6285878698151';

type WaProduct = Pick<Product, 'name' | 'priceIdr' | 'status' | 'waMessage'>;

export function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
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
