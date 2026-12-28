import type { Metadata } from 'next';
import { PageShell } from '@/components/PageShell';
import { getSiteSettings } from '@/lib/content';
import { INDEXABLE_ROBOTS, siteBaseUrl } from '@/lib/seo';
import { waLink } from '@/lib/whatsapp';

export const metadata: Metadata = {
  title: 'How to Order',
  description:
    'How ordering works at Snithwork64: pick a product, message us on WhatsApp, confirm stock and shipping, pay, and receive. Payments, shipping, pre-order, and FAQ.',
  alternates: { canonical: '/how-to-order' },
  robots: INDEXABLE_ROBOTS,
  openGraph: {
    type: 'website',
    url: '/how-to-order',
    siteName: 'Snithwork64',
    locale: 'en_US',
    title: 'How to Order | Snithwork64',
    description:
      'Step-by-step WhatsApp ordering, payment methods, shipping notes, and frequently asked questions.',
    images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: 'Snithwork64' }],
  },
};

const baseUrl = siteBaseUrl();
const ORDER_MESSAGE = "Hi snithwork64! I'd like to ask about ordering.";

export default async function HowToOrderPage() {
  const site = await getSiteSettings();
  const { help } = site;

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: help.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'How to order', item: `${baseUrl}/how-to-order` },
    ],
  };

  return (
    <PageShell site={site}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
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
              How to order
            </li>
          </ol>
        </nav>

        <header className="mt-8">
          <p className="flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-signal">
            <span aria-hidden="true" className="slash-mark" />
            Help
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl">
            How to order
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-steel">{help.intro}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={waLink(ORDER_MESSAGE, site.contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-signal w-full sm:w-auto"
            >
              Ask on WhatsApp
            </a>
            <a href="/#products" className="btn btn-line w-full sm:w-auto">
              Browse products
            </a>
          </div>
        </header>

        <section className="mt-12" aria-labelledby="steps-title">
          <h2
            id="steps-title"
            className="font-display text-2xl font-bold uppercase tracking-tight text-bone sm:text-3xl"
          >
            Ordering steps
          </h2>
          <ol className="mt-5 border-t border-white/10">
            {help.steps.map((step, index) => (
              <li
                key={`${step.title}-${index}`}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/10 py-5 sm:grid-cols-[4rem_minmax(0,1fr)]"
              >
                <span className="font-display text-3xl font-bold leading-none text-signal tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-bone">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-steel">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="payments-title" className="border border-white/10 bg-carbon-2 p-5">
            <h2
              id="payments-title"
              className="font-display text-xl font-bold uppercase tracking-tight text-bone"
            >
              Payment
            </h2>
            <ul className="mt-4 space-y-3">
              {help.paymentMethods.map((method) => (
                <li key={method.label} className="border-t border-white/10 pt-3 first:border-t-0 first:pt-0">
                  <p className="font-display text-base font-bold uppercase tracking-wide text-bone">
                    {method.label}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-steel">{method.note}</p>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="shipping-title" className="border border-white/10 bg-carbon-2 p-5">
            <h2
              id="shipping-title"
              className="font-display text-xl font-bold uppercase tracking-tight text-bone"
            >
              Shipping
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-steel">{help.shippingNote}</p>
          </section>
        </div>

        <section id="faq" className="mt-14 scroll-mt-24" aria-labelledby="faq-title">
          <h2
            id="faq-title"
            className="font-display text-2xl font-bold uppercase tracking-tight text-bone sm:text-3xl"
          >
            Frequently asked questions
          </h2>
          <div className="mt-5 border-t border-white/10">
            {help.faq.map((item, index) => (
              <details key={`${item.question}-${index}`} className="group border-b border-white/10">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-bold uppercase leading-tight tracking-tight text-bone transition-colors hover:text-signal focus-visible:text-signal [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center border border-white/20 font-body text-base leading-none text-steel transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 text-sm leading-relaxed text-steel">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <a
            href={waLink(ORDER_MESSAGE, site.contact.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-signal w-full sm:w-auto"
          >
            Still have a question? Chat on WhatsApp
          </a>
        </div>
      </div>
    </PageShell>
  );
}
