import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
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
  openGraph: {
    type: 'website',
    siteName: 'snithwork64',
    title: 'snithwork64 | Small Details Matter',
    description,
    images: [
      {
        url: '/brand/backdrop.png',
        width: 900,
        height: 1600,
        alt: 'snithwork64 dark carbon backdrop',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'snithwork64 | Small Details Matter',
    description,
  },
};

export const viewport: Viewport = {
  themeColor: '#0B0C0E',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${jakarta.variable}`}>
      <body className="bg-carbon font-body text-bone antialiased">
        {children}
      </body>
    </html>
  );
}
