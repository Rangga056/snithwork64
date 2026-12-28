import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { GuideBody } from '@/components/GuideBody';
import { PageShell } from '@/components/PageShell';
import { CATEGORY_BY_SLUG } from '@/lib/categories';
import { getArticle, getArticles, getSiteSettings } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';
import { waLink } from '@/lib/whatsapp';

type PageProps = { params: Promise<{ slug: string }> };

// Allow draft previews and newly published slugs to render without a rebuild.
export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Guide not found' };

  const description = article.seoDescription ?? article.excerpt;
  const title = article.seoTitle ?? article.title;
  const ogImage =
    article.cover && !article.cover.src.endsWith('.svg')
      ? {
          url: article.cover.src,
          alt: article.cover.alt,
          width: article.cover.width ?? 1200,
          height: article.cover.height ?? 630,
        }
      : { url: '/brand/og-card.png', width: 1200, height: 630, alt: 'Snithwork64' };
  const keywords = article.keywords ?? [
    article.title,
    'diecast',
    'scale model',
    'Snithwork64',
  ];

  return {
    title: article.seoTitle ? { absolute: article.seoTitle } : article.title,
    description,
    keywords,
    alternates: { canonical: `/guides/${article.slug}` },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      type: 'article',
      siteName: 'Snithwork64',
      locale: 'en_US',
      title,
      description,
      url: `/guides/${article.slug}`,
      publishedTime: article.publishedAt,
      ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}),
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}

const baseUrl = siteBaseUrl();

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const [site, article] = await Promise.all([getSiteSettings(), getArticle(slug)]);
  if (!article) notFound();

  const category = article.category ? CATEGORY_BY_SLUG[article.category] : null;
  const url = `${baseUrl}/guides/${article.slug}`;

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.seoDescription ?? article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    inLanguage: 'en',
    author: { '@type': 'Organization', name: 'Snithwork64', url: `${baseUrl}/` },
    publisher: {
      '@type': 'Organization',
      name: 'Snithwork64',
      logo: { '@type': 'ImageObject', url: `${baseUrl}/icon-512.png`, width: 512, height: 512 },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...(category ? { articleSection: category.label } : {}),
    ...(article.keywords ? { keywords: article.keywords.join(', ') } : {}),
    ...(article.cover
      ? {
          image: article.cover.src.startsWith('http')
            ? article.cover.src
            : `${baseUrl}${article.cover.src}`,
        }
      : {}),
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${baseUrl}/guides` },
      { '@type': 'ListItem', position: 3, name: article.title, item: url },
    ],
  };

  return (
    <PageShell site={site}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }}
      />
      <article className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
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
                href="/guides"
                className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
              >
                Guides
              </a>
            </li>
            <li aria-hidden="true" className="px-2 text-white/25">
              /
            </li>
            <li aria-current="page" className="inline-flex min-h-11 items-center truncate text-bone">
              {article.title}
            </li>
          </ol>
        </nav>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-steel">
            {category && (
              <a
                href={category.path}
                className="font-display font-bold uppercase tracking-[0.16em] text-signal underline decoration-signal/40 underline-offset-4"
              >
                {category.label}
              </a>
            )}
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          </div>
          <h1 className="mt-3 break-words font-display text-4xl font-bold uppercase leading-[0.9] tracking-tight text-bone sm:text-5xl">
            {article.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-steel">{article.excerpt}</p>
        </header>

        {article.cover && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden border border-white/12 bg-carbon-2">
            <Image
              src={article.cover.src}
              alt={article.cover.alt}
              fill
              priority
              sizes="(min-width: 768px) 720px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-4 pb-4">
          <GuideBody body={article.body} />
        </div>

        <footer className="mt-10 border-t border-white/10 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {category && (
              <a href={category.path} className="btn btn-signal w-full sm:w-auto">
                Browse {category.plural}
              </a>
            )}
            <a
              href={waLink(`Hi snithwork64! I read your guide "${article.title}" and have a question.`, site.contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-line w-full sm:w-auto"
            >
              Ask on WhatsApp
            </a>
            <a href="/how-to-order" className="btn btn-line w-full sm:w-auto">
              How to order
            </a>
          </div>
          <p className="mt-5">
            <a
              href="/guides"
              className="inline-flex min-h-11 items-center text-sm font-medium text-steel underline decoration-white/25 underline-offset-4 transition-colors hover:text-bone"
            >
              Back to all guides
            </a>
          </p>
        </footer>
      </article>
    </PageShell>
  );
}
