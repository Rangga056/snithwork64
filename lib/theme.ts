import type { ThemePalette } from './types.ts';

export const DEFAULT_THEME: ThemePalette = {
  primary: '#0B0C0E',
  secondary: '#121417',
  accent: '#FFB000',
};

export const THEME_KEYS: (keyof ThemePalette)[] = ['primary', 'secondary', 'accent'];

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const LIGHT_TEXT = '#F4F1EA';
const DARK_TEXT = '#0B0C0E';

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR.test(value.trim());
}

function parseHex(hex: string): [number, number, number] {
  return [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function toHex(channels: [number, number, number]): string {
  return `#${channels
    .map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

/** Mixes color A toward color B by amount (0..1). */
function mixHex(a: string, b: string, amount: number): string {
  const ca = parseHex(a);
  const cb = parseHex(b);
  return toHex([
    ca[0] + (cb[0] - ca[0]) * amount,
    ca[1] + (cb[1] - ca[1]) * amount,
    ca[2] + (cb[2] - ca[2]) * amount,
  ]);
}

function luminance(hex: string): number {
  const channels = parseHex(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Picks light or dark text with the higher contrast against the primary color. */
export function textColorFor(primary: string): string {
  return contrast(primary, LIGHT_TEXT) >= contrast(primary, DARK_TEXT) ? LIGHT_TEXT : DARK_TEXT;
}

/** Maps the 3-color palette to the CSS custom properties used across the site. */
export function themeStyle(theme: ThemePalette): Record<string, string> {
  const text = textColorFor(theme.primary);
  return {
    '--carbon': theme.primary,
    '--carbon-2': theme.secondary,
    '--carbon-3': mixHex(theme.secondary, text, 0.04),
    '--bone': text,
    '--steel': mixHex(text, theme.primary, 0.26),
    '--signal': theme.accent,
    '--signal-bright': mixHex(theme.accent, '#FFFFFF', 0.16),
  };
}
