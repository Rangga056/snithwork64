import type { CSSProperties } from 'react';
import type { Metadata, Viewport } from 'next';
import { draftMode } from 'next/headers';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
import { PreviewBanner } from '@/components/PreviewBanner';
import { PreviewVisualEditing } from '@/components/PreviewVisualEditing';
import { Snowfall } from '@/components/Snowfall';
import { getSiteSettings } from '@/lib/content';
import { siteBaseUrl } from '@/lib/seo';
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

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  const title = site.seo.title;
  const description = site.seo.description;

  return {
    metadataBase: new URL(siteBaseUrl()),
    title: {
      default: title,
      template: '%s | Snithwork64',
    },
    description,
    keywords: site.seo.keywords,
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
      title,
      description,
      images: [
        {
          url: '/brand/og-card.png',
          width: 1200,
          height: 630,
          alt: 'Snithwork64: diecast parts, accessories, decals, and figures',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/og-card.png'],
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const site = await getSiteSettings();
  return {
    themeColor: site.theme.primary,
    colorScheme: 'dark',
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteSettings();
  let preview = false;
  try {
    preview = (await draftMode()).isEnabled;
  } catch {
    preview = false;
  }
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${jakarta.variable}`}
      style={themeStyle(site.theme) as CSSProperties}
    >
      <body className="bg-carbon font-body text-bone antialiased">
        {site.seasonal.snow && <Snowfall />}
        {children}
        {preview && <PreviewVisualEditing />}
        <PreviewBanner />
      </body>
    </html>
  );
}
