import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/PageShell';
import { ProductCard } from '@/components/ProductCard';
import { Reveal } from '@/components/Reveal';
import { CATEGORIES, CATEGORY_BY_LANDING_SLUG } from '@/lib/categories';
import { sortProducts } from '@/lib/catalog';
import { getProducts, getSiteSettings } from '@/lib/content';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';
import { waLink } from '@/lib/whatsapp';

type PageProps = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category: category.path.slice(1) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: landingSlug } = await params;
  const category = CATEGORY_BY_LANDING_SLUG[landingSlug];
  if (!category) return { title: 'Not found' };
  const title = `${category.seoTitle} | Snithwork64`;
  return {
    title: { absolute: title },
    description: category.description,
    alternates: { canonical: category.path },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      type: 'website',
      url: category.path,
      siteName: 'Snithwork64',
      locale: 'en_US',
      title,
      description: category.description,
      images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: category.description,
      images: ['/brand/og-card.png'],
    },
  };
}

const baseUrl = siteBaseUrl();

export default async function CategoryLandingPage({ params }: PageProps) {
  const { category: landingSlug } = await params;
  const category = CATEGORY_BY_LANDING_SLUG[landingSlug];
  if (!category) notFound();

  const [site, products] = await Promise.all([getSiteSettings(), getProducts()]);
  const items = sortProducts(
    products.filter((product) => product.category === category.slug),
    'newest',
  );
  const pageUrl = `${baseUrl}${category.path}`;

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${category.seoTitle} | Snithwork64`,
    description: category.description,
    url: pageUrl,
    isPartOf: { '@id': `${baseUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name,
        url: `${baseUrl}/products/${product.slug}`,
      })),
    },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${baseUrl}/#products` },
      { '@type': 'ListItem', position: 3, name: category.plural, item: pageUrl },
    ],
  };

  return (
    <PageShell site={site}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }}
      />
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <nav aria-label="Breadcrumb" className="border-b border-white/10">
          <ol className="flex flex-wrap items-center text-xs font-medium uppercase tracking-[0.12em] text-steel">
            <li>
              <a
                href="/"
                className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
              >
                Home
              </a>
            </li>
            <li aria-hidden="true" className="px-2 text-white/25">
              /
            </li>
            <li>
              <a
                href="/#products"
                className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
              >
                Products
              </a>
            </li>
            <li aria-hidden="true" className="px-2 text-white/25">
              /
            </li>
            <li aria-current="page" className="inline-flex min-h-11 items-center text-bone">
              {category.plural}
            </li>
          </ol>
        </nav>

        <header className="mt-8 max-w-3xl">
          <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
            <span aria-hidden="true" className="slash-mark" />
            {category.seoTitle}
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl">
            {category.plural}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-steel">{category.intro}</p>
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-steel">
            {items.length} {items.length === 1 ? 'product' : 'products'} ·{' '}
            <a
              href={`/?category=${category.slug}#products`}
              className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-bone"
            >
              View in full catalog
            </a>
          </p>
        </header>

        {items.length === 0 ? (
          <div className="mt-10 border-y border-white/10 bg-carbon-2 px-5 py-10 sm:px-8">
            <p className="font-display text-3xl font-semibold uppercase leading-none tracking-tight text-bone">
              Nothing listed here yet
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-steel">
              New {category.plural.toLowerCase()} are added regularly. Message us on WhatsApp and we
              can tell you what is available or on the way.
            </p>
            <a
              href={waLink(`Hi snithwork64! I'm looking for ${category.plural.toLowerCase()}.`, site.contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-signal mt-5"
            >
              Ask on WhatsApp
            </a>
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {items.map((product, index) => (
              <li key={product.slug} className="h-full">
                <Reveal className="h-full" delay={index % 4}>
                  <ProductCard product={product} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <a href="/how-to-order" className="btn btn-line w-full sm:w-auto">
            How ordering works
          </a>
          <a href="/guides" className="btn btn-line w-full sm:w-auto">
            Read guides
          </a>
        </div>
      </div>
    </PageShell>
  );
}
