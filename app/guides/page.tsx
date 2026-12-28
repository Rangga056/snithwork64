import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { CATEGORY_BY_SLUG } from '@/lib/categories';
import { getArticles, getSiteSettings } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Guides',
  description:
    'Guides and tips from Snithwork64: applying waterslide decals, understanding diecast scales, and choosing wheels and detail parts for scale models.',
  alternates: { canonical: '/guides' },
  robots: INDEXABLE_ROBOTS,
  openGraph: {
    type: 'website',
    url: '/guides',
    siteName: 'Snithwork64',
    locale: 'en_US',
    title: 'Guides | Snithwork64',
    description:
      'Guides and tips on diecast decals, scales, wheels, and detail parts from Snithwork64.',
    images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: 'Snithwork64' }],
  },
};

const baseUrl = siteBaseUrl();

export default async function GuidesPage() {
  const [site, articles] = await Promise.all([getSiteSettings(), getArticles()]);

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Guides | Snithwork64',
    url: `${baseUrl}/guides`,
    isPartOf: { '@id': `${baseUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: article.title,
        url: `${baseUrl}/guides/${article.slug}`,
      })),
    },
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${baseUrl}/guides` },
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
            <li aria-current="page" className="inline-flex min-h-11 items-center text-bone">
              Guides
            </li>
          </ol>
        </nav>

        <header className="mt-8 max-w-2xl">
          <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
            <span aria-hidden="true" className="slash-mark" />
            Guides
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl">
            Build notes &amp; how-tos.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-steel">
            Practical notes on decals, scale, wheels, and finishing a scale model, written from the
            bench at Snithwork64.
          </p>
        </header>

        {articles.length === 0 ? (
          <div className="mt-10 border-y border-white/10 bg-carbon-2 px-5 py-10 sm:px-8">
            <p className="font-display text-3xl font-semibold uppercase leading-none tracking-tight text-bone">
              Guides are on the way
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-steel">
              We are writing the first guides now. In the meantime, browse the catalog or ask us
              directly on WhatsApp.
            </p>
            <a href="/#products" className="btn btn-signal mt-5">
              Browse products
            </a>
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => {
              const category = article.category ? CATEGORY_BY_SLUG[article.category] : null;
              return (
                <li key={article.slug} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden border border-white/12 bg-carbon-2 transition-colors hover:border-signal focus-within:border-signal">
                    {article.cover ? (
                      <div className="relative aspect-[16/9] overflow-hidden bg-carbon-3">
                        <Image
                          src={article.cover.src}
                          alt={article.cover.alt}
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex aspect-[16/9] items-end justify-between border-b border-white/10 bg-carbon-3 px-4 pb-3 pt-3"
                      >
                        <span className="font-display text-6xl font-bold leading-none text-white/10 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="stamp text-steel/60">Guide</span>
                      </div>
                    )}
                    <div className="flex flex-1 flex-col px-4 py-4 sm:px-5 sm:py-5">
                      <div className="flex items-center gap-3 text-xs text-steel">
                        {category && (
                          <span className="font-display font-bold uppercase tracking-[0.16em] text-signal">
                            {category.label}
                          </span>
                        )}
                        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                      </div>
                      <h2 className="mt-2 font-display text-2xl font-bold uppercase leading-[0.95] tracking-tight text-bone">
                        <Link href={`/guides/${article.slug}`} className="after:absolute after:inset-0">
                          {article.title}
                        </Link>
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-steel">{article.excerpt}</p>
                      <span className="mt-auto pt-4 font-display text-xs font-bold uppercase tracking-[0.16em] text-bone transition-colors group-hover:text-signal">
                        Read guide
                      </span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
