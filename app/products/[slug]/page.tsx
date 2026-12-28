import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Marquee } from '@/components/Marquee';
import { Navbar } from '@/components/Navbar';
import { PageBackdrop } from '@/components/PageBackdrop';
import { PriceCountUp } from '@/components/PriceCountUp';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductMobileCta } from '@/components/ProductMobileCta';
import { ProductPanelMotion } from '@/components/ProductPanelMotion';
import { ProductStrip } from '@/components/ProductStrip';
import { ProductTitleScramble } from '@/components/ProductTitleScramble';
import { ShareButton } from '@/components/ShareButton';
import { CategoryTag, StatusTag } from '@/components/StockTag';
import { CATEGORY_BY_SLUG } from '@/lib/categories';
import { getProduct, getProducts, getSiteSettings } from '@/lib/content';
import { fetchUsdRate, formatRateDate } from '@/lib/currency';
import { getRecommended, getSimilar } from '@/lib/recommend';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';
import { STATUS_DETAIL, STATUS_LABEL } from '@/lib/status';
import { askMessage, productMessage, waLink } from '@/lib/whatsapp';

// Allow draft previews and newly published slugs to render without a rebuild.
export const dynamicParams = true;

type PageProps = { params: Promise<{ slug: string }> };

const baseUrl = siteBaseUrl();

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [product, site] = await Promise.all([getProduct(slug), getSiteSettings()]);
  if (!product) return { title: 'Product not found' };

  const category = CATEGORY_BY_SLUG[product.category];
  const first = product.images[0];
  const description =
    product.seoDescription ??
    product.description[0] ??
    `${product.name} from the Snithwork64 ${category.label.toLowerCase()} catalog.`;
  const ogImage =
    first && !first.src.endsWith('.svg')
      ? { url: first.src, alt: first.alt, width: first.width ?? 1200, height: first.height ?? 900 }
      : { url: '/brand/og-card.png', width: 1200, height: 630, alt: 'Snithwork64: diecast parts, accessories, decals, and figures' };
  const keywords = [
    ...new Set([
      ...(product.keywords && product.keywords.length > 0
        ? product.keywords
        : [product.name, category.label, category.plural, 'Snithwork64']),
      ...site.seo.keywords.slice(0, 3),
    ]),
  ];
  const displayTitle = product.seoTitle ?? `${product.name} | ${category.label} | Snithwork64`;

  return {
    title: product.seoTitle ? { absolute: product.seoTitle } : `${product.name} | ${category.label}`,
    description,
    keywords,
    alternates: { canonical: `/products/${product.slug}` },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      type: 'website',
      siteName: 'Snithwork64',
      locale: 'en_US',
      title: displayTitle,
      description,
      url: `/products/${product.slug}`,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: displayTitle,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const [site, products] = await Promise.all([getSiteSettings(), getProducts()]);
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  const category = CATEGORY_BY_SLUG[product.category];
  const similar = getSimilar(products, product, 4);
  const recommended = getRecommended(
    products,
    product,
    similar.map((item) => item.slug),
    4,
  );

  const rate = product.priceIdr != null ? await fetchUsdRate() : null;
  const productUrl = `${baseUrl}/products/${product.slug}`;
  const primaryHref = waLink(productMessage(product, productUrl), site.contact.whatsappNumber);
  const askHref = waLink(askMessage(product, productUrl), site.contact.whatsappNumber);

  const primaryLabel =
    product.status === 'coming_soon'
      ? 'Notify me when available'
      : product.status === 'sold'
        ? 'Ask about restock'
        : product.status === 'preorder'
          ? 'Pre-order on WhatsApp'
          : 'Order on WhatsApp';

  const mobileLabel =
    product.status === 'coming_soon'
      ? 'Notify me'
      : product.status === 'sold'
        ? 'Ask restock'
        : product.status === 'preorder'
          ? 'Pre-order'
          : 'Order now';

  const rateDate = rate ? formatRateDate(rate.updatedAt) : null;

  const marketplaces = [
    { label: 'Shopee', href: product.shopeeUrl },
    { label: 'Tokopedia', href: product.tokopediaUrl },
    { label: 'TikTok Shop', href: product.tiktokShopUrl },
  ].filter((entry): entry is { label: string; href: string } =>
    Boolean(entry.href && entry.href.length > 0),
  );

  const scale = product.scale;

  const availability =
    product.status === 'ready'
      ? 'https://schema.org/InStock'
      : product.status === 'preorder'
        ? 'https://schema.org/PreOrder'
        : product.status === 'sold'
          ? 'https://schema.org/SoldOut'
          : 'https://schema.org/OutOfStock';

  const productLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      product.seoDescription ??
      (product.description.join(' ') ||
        `${product.name} from the Snithwork64 ${category.label.toLowerCase()} catalog.`),
    sku: product.slug,
    category: category.label,
    url: productUrl,
    keywords: [
      ...new Set([
        ...(product.keywords && product.keywords.length > 0
          ? product.keywords
          : [product.name, category.label, category.plural, 'Snithwork64']),
        ...site.seo.keywords.slice(0, 3),
      ]),
    ].join(', '),
    brand: { '@type': 'Brand', name: 'Snithwork64' },
    image:
      product.images.length > 0
        ? product.images.map((image) =>
            image.src.startsWith('http') ? image.src : `${baseUrl}${image.src}`,
          )
        : [`${baseUrl}/brand/og-card.png`],
    ...(product.createdAt ? { releaseDate: product.createdAt } : {}),
    ...(product.specs && product.specs.length > 0
      ? {
          additionalProperty: product.specs.map((spec) => ({
            '@type': 'PropertyValue',
            name: spec.label,
            value: spec.value,
          })),
        }
      : {}),
    ...(product.priceIdr != null
      ? {
          offers: {
            '@type': 'Offer',
            url: productUrl,
            priceCurrency: 'IDR',
            price: product.priceIdr,
            availability,
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: 'Snithwork64', url: `${baseUrl}/` },
          },
        }
      : {}),
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${baseUrl}/#products` },
      {
        '@type': 'ListItem',
        position: 3,
        name: category.label,
        item: `${baseUrl}${category.path}`,
      },
      { '@type': 'ListItem', position: 4, name: product.name, item: productUrl },
    ],
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }}
      />
      <PageBackdrop />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Marquee items={site.marqueeTexts} />
      <Navbar site={site} />

      <main id="main" className="flex-1">
        <div className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-8 sm:pb-8 sm:pt-8 md:pb-8">
          <nav aria-label="Breadcrumb" className="border-b border-white/10">
            <ol className="flex flex-wrap items-center text-xs font-medium uppercase tracking-[0.12em] text-steel">
              <li>
                <a href="/" className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone">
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
              <li>
                <a
                  href={category.path}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
                >
                  {category.label}
                </a>
              </li>
              <li aria-hidden="true" className="px-2 text-white/25">
                /
              </li>
              <li aria-current="page" className="inline-flex min-h-11 items-center break-words text-bone">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="mt-6 grid gap-8 sm:mt-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start lg:gap-12 xl:gap-16">
            <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
              <ProductGallery images={product.images} name={product.name} slug={product.slug} />
            </div>

            <ProductPanelMotion>
              <div data-enter="0" className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href={category.path}
                  className="inline-flex min-h-11 items-center"
                >
                  <CategoryTag category={product.category} />
                </a>
                <StatusTag status={product.status} />
              </div>

              <ProductTitleScramble
                name={product.name}
                delay={60}
                className="mt-2 break-words font-display text-5xl font-bold uppercase leading-[0.86] tracking-tight text-bone sm:text-6xl xl:text-7xl"
              />

              <p data-enter="90" className="mt-4 max-w-md border-l-2 border-white/15 pl-3 text-sm leading-relaxed text-steel">
                {STATUS_DETAIL[product.status]}
              </p>

              <div data-enter="180" className="relative mt-7 border-y border-white/10 bg-carbon-2 py-5 pl-5 pr-7 sm:pl-6">
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-signal" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-2 bg-[repeating-linear-gradient(to_bottom,rgba(244,241,234,0.22)_0_1px,transparent_1px_6px)]"
                />
                <p className="font-display text-[11px] font-bold uppercase leading-none tracking-[0.2em] text-steel">
                  Price
                </p>
                {product.priceIdr != null ? (
                  <>
                    <PriceCountUp priceIdr={product.priceIdr} usdRate={rate?.rate ?? null} delay={220} />
                    {rateDate && (
                      <p className="mt-2 text-xs text-steel">Rate {rateDate}</p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="mt-2 font-display text-3xl font-bold uppercase leading-none text-bone sm:text-4xl">
                      Price to be announced
                    </p>
                    <p className="mt-2 text-sm text-steel">
                      Pricing not listed yet. Message us on WhatsApp for the current price.
                    </p>
                  </>
                )}
              </div>

              <dl
                data-enter="300"
                className={`mt-6 grid ${scale ? 'grid-cols-3' : 'grid-cols-2'} border-y border-white/10`}
              >
                <div className="py-3.5 pr-3">
                  <dt className="font-display text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-steel">
                    Category
                  </dt>
                  <dd className="mt-2 font-display text-sm font-bold uppercase tracking-wide text-bone sm:text-base">
                    {category.label}
                  </dd>
                </div>
                {scale && (
                  <div className="border-l border-white/10 px-3 py-3.5">
                    <dt className="font-display text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-steel">
                      Scale
                    </dt>
                    <dd className="mt-1.5">
                      <span className="stamp text-bone">{scale}</span>
                    </dd>
                  </div>
                )}
                <div className="border-l border-white/10 py-3.5 pl-3">
                  <dt className="font-display text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-steel">
                    Status
                  </dt>
                  <dd className="mt-2 font-display text-sm font-bold uppercase tracking-wide text-bone sm:text-base">
                    {STATUS_LABEL[product.status]}
                  </dd>
                </div>
              </dl>

              {product.description.length > 0 && (
                <div className="mt-6 space-y-3 text-sm leading-relaxed text-steel">
                  {product.description.map((paragraph, index) => (
                    <p key={index} className="scroll-reveal">{paragraph}</p>
                  ))}
                </div>
              )}

              {product.specs && product.specs.length > 0 && (
                <section aria-labelledby="product-specs" className="mt-7">
                  <h2
                    id="product-specs"
                    className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-steel"
                  >
                    <span aria-hidden="true" className="slash-mark" />
                    Specifications
                  </h2>
                  <dl className="mt-3 border-t border-white/10">
                    {product.specs.map((spec, index) => (
                      <div
                        key={`${spec.label}-${index}`}
                        className="scroll-reveal grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-x-4 border-b border-white/10 py-2.5"
                      >
                        <dt className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-steel">
                          {spec.label}
                        </dt>
                        <dd className="break-words text-sm font-medium text-bone">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <div id="product-cta" data-enter="560" className="mt-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-signal w-full sm:w-auto"
                  >
                    {primaryLabel}
                  </a>
                  <a
                    href={askHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-line w-full sm:w-auto"
                  >
                    Ask about this item
                  </a>
                  <ShareButton title={product.name} />
                </div>
                {marketplaces.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-steel">
                      Also on
                    </span>
                    {marketplaces.map((marketplace) => (
                      <a
                        key={marketplace.label}
                        href={marketplace.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center border border-white/15 bg-carbon-2 px-3 font-display text-xs font-bold uppercase tracking-[0.12em] text-bone transition-colors hover:border-signal hover:text-signal"
                      >
                        {marketplace.label}
                      </a>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-xs leading-relaxed text-steel">
                  Opens WhatsApp with a pre-filled message. No payment is taken on this site.{' '}
                  <a
                    href="/how-to-order"
                    className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-bone"
                  >
                    How ordering works
                  </a>
                </p>
              </div>
            </ProductPanelMotion>
          </div>

          {similar.length > 0 && (
            <ProductStrip
              id="similar-products"
              title="Similar products"
              eyebrow={category.plural}
              products={similar}
            />
          )}

          {recommended.length > 0 && (
            <ProductStrip
              id="recommended-products"
              title="Recommended for you"
              eyebrow="From the catalog"
              products={recommended}
            />
          )}

          <div className="mt-12 border-t border-white/10 pt-4">
            <a
              href="/#products"
              className="inline-flex min-h-11 items-center text-sm font-medium text-steel underline decoration-white/25 underline-offset-4 transition-colors hover:text-bone"
            >
              Back to all products
            </a>
          </div>
        </div>
      </main>

      <ProductMobileCta priceIdr={product.priceIdr} href={primaryHref} label={mobileLabel} />
      <Footer site={site} />
    </div>
  );
}
