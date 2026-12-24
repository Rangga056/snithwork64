import type { CSSProperties } from 'react';
import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
import { getSiteSettings } from '@/lib/content';
import { themeStyle } from '@/lib/theme';
import './globals.css';

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://snithwork64.vercel.app').replace(
  /\/+$/,
  '',
);
const defaultTitle = 'Snithwork64 | 1:64 Parts, Accessories, Decals & Figures';
const description =
  'Browse 1:64 scale parts, accessories, decals, and figures from Snithwork64. Open any product for photos, details, and direct WhatsApp orders.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: '%s | Snithwork64',
  },
  description,
  applicationName: 'Snithwork64',
  verification: {
    google: 'fT-00BBi_MPf6xCfLtVDbET3LNw_5ZH393qYrwwprDE',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon', sizes: 'any' },
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Snithwork64',
    locale: 'en_US',
    title: defaultTitle,
    description,
    images: [
      {
        url: '/brand/og-card.png',
        width: 1200,
        height: 630,
        alt: 'Snithwork64: 1:64 parts, accessories, decals, and figures',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description,
    images: ['/brand/og-card.png'],
  },
};

export async function generateViewport(): Promise<Viewport> {
  const site = await getSiteSettings();
  return {
    themeColor: site.theme.primary,
    colorScheme: 'dark',
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteSettings();
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${jakarta.variable}`}
      style={themeStyle(site.theme) as CSSProperties}
    >
      <body className="bg-carbon font-body text-bone antialiased">
        {children}
      </body>
    </html>
  );
}
