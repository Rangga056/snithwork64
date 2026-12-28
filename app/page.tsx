import type { Metadata } from 'next';
import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Marquee } from '@/components/Marquee';
import { Navbar } from '@/components/Navbar';
import { PageBackdrop } from '@/components/PageBackdrop';
import { ProductGrid } from '@/components/ProductGrid';
import { Reveal } from '@/components/Reveal';
import { catalogPayload, DEFAULT_CATALOG_QUERY } from '@/lib/catalog';
import { getProducts, getSiteSettings } from '@/lib/content';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  const title = site.seo.title;
  const description = site.seo.description;

  return {
    title: { absolute: title },
    description,
    keywords: site.seo.keywords,
    alternates: { canonical: '/' },
    robots: INDEXABLE_ROBOTS,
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

const baseUrl = siteBaseUrl();
const SERVER_CATALOG = process.env.NEXT_PUBLIC_CATALOG_SERVER_SEARCH === 'true';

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
        description: site.seo.description,
        slogan: site.tagline,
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
        description: site.seo.description,
        keywords: site.seo.keywords.join(', '),
        inLanguage: 'en',
        publisher: { '@id': `${baseUrl}/#organization` },
      },
      {
        '@type': 'WebPage',
        '@id': `${baseUrl}/#webpage`,
        url: `${baseUrl}/`,
        name: site.seo.title,
        description: site.seo.description,
        isPartOf: { '@id': `${baseUrl}/#website` },
        about: { '@id': `${baseUrl}/#organization` },
        inLanguage: 'en',
      },
      {
        '@type': 'ItemList',
        '@id': `${baseUrl}/#catalog`,
        name: 'Snithwork64 catalog',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 30).map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: product.name,
          url: `${baseUrl}/products/${product.slug}`,
        })),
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
                    {site.copy.catalogEyebrow}
                  </p>
                  <h2
                    id="products-title"
                    className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl"
                  >
                    {site.copy.catalogTitle}
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-steel md:text-right">
                  {site.copy.catalogIntro}
                </p>
              </div>
            </Reveal>

            <div className="mt-8">
              {SERVER_CATALOG ? (
                <ProductGrid
                  serverMode
                  initial={catalogPayload(products, DEFAULT_CATALOG_QUERY)}
                />
              ) : (
                <ProductGrid products={products} />
              )}
            </div>
          </div>
        </section>

        <ContactSection site={site} />
      </main>

      <Footer site={site} />
    </div>
  );
}
