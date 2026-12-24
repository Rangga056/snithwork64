import type { Metadata } from 'next';
import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Marquee } from '@/components/Marquee';
import { Navbar } from '@/components/Navbar';
import { PageBackdrop } from '@/components/PageBackdrop';
import { ProductGrid } from '@/components/ProductGrid';
import { Reveal } from '@/components/Reveal';
import { Snowfall } from '@/components/Snowfall';
import { getProducts, getSiteSettings } from '@/lib/content';

const homeTitle = 'Snithwork64 | 1:64 Parts, Accessories, Decals & Figures';
const siteDescription =
  'Browse 1:64 scale parts, accessories, decals, and figures from Snithwork64. Open any product for photos, details, and direct WhatsApp orders.';

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: siteDescription,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Snithwork64',
    locale: 'en_US',
    title: homeTitle,
    description: siteDescription,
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
    title: homeTitle,
    description: siteDescription,
    images: ['/brand/og-card.png'],
  },
};

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://snithwork64.vercel.app').replace(
  /\/+$/,
  '',
);

export default async function HomePage() {
  const [site, products] = await Promise.all([getSiteSettings(), getProducts()]);
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'Snithwork64',
        alternateName: 'snithwork64',
        url: `${baseUrl}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${baseUrl}/brand/og-card.png`,
        sameAs: [
          site.contact.facebook,
          site.contact.instagram,
          site.contact.tiktok,
          site.contact.shopee,
        ],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            telephone: `+${site.contact.whatsappNumber}`,
            url: `https://wa.me/${site.contact.whatsappNumber}`,
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        name: 'Snithwork64',
        alternateName: 'snithwork64',
        url: `${baseUrl}/`,
        inLanguage: 'en',
        publisher: { '@id': `${baseUrl}/#organization` },
      },
    ],
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <PageBackdrop />
      <Snowfall />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Marquee items={site.marqueeTexts} />
      <Navbar site={site} />

      <main id="main" className="flex-1">
        <Hero site={site} />

        <section
          id="products"
          aria-labelledby="products-title"
          className="border-b border-white/10 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="flex items-center gap-3 text-sm font-medium text-steel">
                    <span aria-hidden="true" className="slash-mark" />
                    Catalog · 1:64 scale
                  </p>
                  <h2
                    id="products-title"
                    className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl"
                  >
                    Parts, accessories, decals, and figures.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-steel md:text-right">
                  Browse by category. Open any product for photos, specs, and a WhatsApp order
                  line.
                </p>
              </div>
            </Reveal>

            <div className="mt-8">
              <ProductGrid products={products} />
            </div>
          </div>
        </section>

        <ContactSection site={site} />
      </main>

      <Footer site={site} />
    </div>
  );
}
