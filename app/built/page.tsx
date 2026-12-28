import type { Metadata } from 'next';
import Image from 'next/image';
import { PageShell } from '@/components/PageShell';
import { getBuilds, getSiteSettings } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';
import { waLink } from '@/lib/whatsapp';

export const metadata: Metadata = {
  title: 'Built with Snithwork64',
  description:
    'Builds from the Snithwork64 community: scale models finished with our parts, accessories, decals, and figures. Send your build photos to be featured.',
  alternates: { canonical: '/built' },
  robots: INDEXABLE_ROBOTS,
  openGraph: {
    type: 'website',
    url: '/built',
    siteName: 'Snithwork64',
    locale: 'en_US',
    title: 'Built with Snithwork64',
    description: 'Scale model builds finished with Snithwork64 parts, decals, and accessories.',
    images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: 'Snithwork64' }],
  },
};

const baseUrl = siteBaseUrl();
const SUBMIT_MESSAGE =
  "Hi snithwork64! I'd like to share my build for the Built with Snithwork64 page.";

export default async function BuiltPage() {
  const [site, builds] = await Promise.all([getSiteSettings(), getBuilds()]);

  const listLd =
    builds.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Built with Snithwork64',
          url: `${baseUrl}/built`,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: builds.length,
            itemListElement: builds.map((build, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: build.title,
              ...(build.images[0]
                ? {
                    image: build.images[0].src.startsWith('http')
                      ? build.images[0].src
                      : `${baseUrl}${build.images[0].src}`,
                  }
                : {}),
            })),
          },
        }
      : null;
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Built with Snithwork64', item: `${baseUrl}/built` },
    ],
  };

  return (
    <PageShell site={site}>
      {listLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd).replace(/</g, '\\u003c') }}
        />
      )}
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
              Built with Snithwork64
            </li>
          </ol>
        </nav>

        <header className="mt-8 max-w-2xl">
          <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
            <span aria-hidden="true" className="slash-mark" />
            Community builds
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl">
            Built with Snithwork64.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-steel">
            Real models finished by customers and on our own bench. Every build is published from
            the studio with the builder&apos;s permission.
          </p>
        </header>

        {builds.length === 0 ? (
          <div className="mt-10 border-y border-white/10 bg-carbon-2">
            <div className="flex flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-12">
              <div className="max-w-lg">
                <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
                  <span aria-hidden="true" className="slash-mark" />
                  No builds published yet
                </p>
                <p className="mt-3 font-display text-3xl font-semibold uppercase leading-none tracking-tight text-bone sm:text-4xl">
                  First builds coming soon
                </p>
                <p className="mt-3 text-sm leading-relaxed text-steel">
                  We only feature real builds. Send a photo of your finished model on WhatsApp or
                  tag us on Instagram to be included here.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <a
                  href={waLink(SUBMIT_MESSAGE, site.contact.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-signal"
                >
                  Send your build
                </a>
                <a
                  href={site.contact.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-line"
                >
                  Tag us on Instagram
                </a>
              </div>
            </div>
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {builds.map((build, index) => (
              <li key={build.id ?? `${build.title}-${index}`}>
                <article className="flex h-full flex-col overflow-hidden border border-white/12 bg-carbon-2">
                  {build.images[0] && (
                    <div className="relative aspect-[4/3] overflow-hidden bg-carbon-3">
                      <Image
                        src={build.images[0].src}
                        alt={build.images[0].alt}
                        fill
                        sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col px-4 py-4 sm:px-5 sm:py-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="break-words font-display text-2xl font-bold uppercase leading-none tracking-tight text-bone">
                        {build.title}
                      </h2>
                      <time
                        dateTime={build.publishedAt}
                        className="shrink-0 text-xs text-steel"
                      >
                        {formatDate(build.publishedAt)}
                      </time>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-steel">{build.caption}</p>
                    {build.images.length > 1 && (
                      <ul className="mt-4 flex gap-2">
                        {build.images.slice(1, 4).map((image, imageIndex) => (
                          <li
                            key={`${image.src}-${imageIndex}`}
                            className="relative h-14 w-16 overflow-hidden border border-white/10 bg-carbon-3"
                          >
                            <Image
                              src={image.src}
                              alt={image.alt}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <p className="text-sm text-steel">
                        Built by <span className="font-medium text-bone">{build.builderName}</span>
                      </p>
                      {build.instagramUrl && (
                        <a
                          href={build.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.12em] text-steel underline decoration-white/25 underline-offset-4 transition-colors hover:text-bone"
                        >
                          Instagram
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
