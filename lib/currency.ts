import type { UsdRate } from './types.ts';

const RATE_URL = 'https://open.er-api.com/v6/latest/IDR';

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u00a0/g, ' ');
}

// Owner-set USD pricing: the converted IDR amount is multiplied by 2.
export const USD_PRICE_MULTIPLIER = 2;

export function usdValue(priceIdr: number, rate: UsdRate): number {
  return priceIdr * rate.rate * USD_PRICE_MULTIPLIER;
}

export function formatUsdApprox(priceIdr: number, rate: UsdRate): string {
  const value = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(usdValue(priceIdr, rate));
  return `≈ US$${value}`;
}

export function formatRateDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export async function fetchUsdRate(): Promise<UsdRate | null> {
  try {
    const init: RequestInit & { next?: { revalidate: number } } = {
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 86400 },
    };
    const res = await fetch(RATE_URL, init);
    if (!res.ok) {
      console.warn(`[currency] rate request failed with HTTP ${res.status}`);
      return null;
    }
    const data: unknown = await res.json();
    const payload = data as {
      result?: unknown;
      rates?: { USD?: unknown };
      time_last_update_utc?: unknown;
    };
    const usd = payload?.rates?.USD;
    if (payload?.result !== 'success' || typeof usd !== 'number' || !Number.isFinite(usd) || usd <= 0) {
      console.warn('[currency] unexpected rate payload');
      return null;
    }
    return {
      rate: usd,
      updatedAt: typeof payload.time_last_update_utc === 'string' ? payload.time_last_update_utc : null,
    };
  } catch (error) {
    console.warn(`[currency] rate fetch failed: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}
