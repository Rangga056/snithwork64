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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://snithwork64.vercel.app';
const description =
  'snithwork64: 1:64 scale parts, accessories, decals, and figures. Browse the catalog and message us on WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'snithwork64 | 1:64 Parts, Accessories, Decals & Figures',
    template: '%s | snithwork64',
  },
  description,
  applicationName: 'snithwork64',
  verification: {
    google: 'fT-00BBi_MPf6xCfLtVDbET3LNw_5ZH393qYrwwprDE',
  },
  openGraph: {
    type: 'website',
    siteName: 'snithwork64',
    locale: 'en_US',
    title: 'snithwork64 | Small Details Matter',
    description,
    images: [
      {
        url: '/brand/og-card.png',
        width: 1200,
        height: 630,
        alt: 'snithwork64: 1:64 parts, accessories, decals, and figures',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'snithwork64 | Small Details Matter',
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
