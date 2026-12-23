import type { SiteSettings } from '@/lib/types';
import { waHref, waLink } from '@/lib/whatsapp';
import { Reveal } from './Reveal';

const CONTACT_MESSAGE =
  "Hi snithwork64! I'd like to ask about availability, pricing, and an order.";

function profileHandle(url: string, fallback: string): string {
  try {
    const part = new URL(url).pathname.split('/').filter(Boolean).pop() ?? '';
    if (!part || part === 'share') return fallback;
    return part.startsWith('@') ? part : `@${part}`;
  } catch {
    return fallback;
  }
}

export function ContactSection({ site }: { site: SiteSettings }) {
  const whatsapp = site.contact.whatsappNumber;
  const waHrefWithMessage = waLink(CONTACT_MESSAGE, whatsapp);

  const channels = [
    {
      label: 'WhatsApp',
      handle: `+${whatsapp}`,
      href: waHref(whatsapp),
      note: 'Chat and orders',
    },
    {
      label: 'Shopee',
      handle: 'Visit the Shopee store',
      href: site.contact.shopee,
      note: 'Marketplace storefront',
    },
    {
      label: 'Instagram',
      handle: profileHandle(site.contact.instagram, 'Visit the Instagram profile'),
      href: site.contact.instagram,
      note: 'Follow',
    },
    {
      label: 'TikTok',
      handle: profileHandle(site.contact.tiktok, 'Visit the TikTok profile'),
      href: site.contact.tiktok,
      note: 'Follow',
    },
    {
      label: 'Facebook',
      handle: 'Visit the Facebook page',
      href: site.contact.facebook,
      note: 'Follow',
    },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-b border-white/10 bg-carbon-2/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-0 select-none font-display text-[12rem] font-bold leading-none text-transparent [-webkit-text-stroke:1px_rgba(244,241,234,0.08)] sm:text-[18rem]"
      >
        1:64
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <Reveal>
          <p className="flex items-center gap-3 text-sm font-medium text-steel">
            <span aria-hidden="true" className="slash-mark" />
            Contact
          </p>
          <h2
            id="contact-title"
            className="mt-3 max-w-xl font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl"
          >
            Ask about any part, decal, or figure.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-steel">
            Send us the product name or what you are looking for. We reply on WhatsApp with
            availability and pricing, and you can also find us on our other channels.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={waHrefWithMessage}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-signal"
            >
              Chat on WhatsApp
            </a>
            <a href="#products" className="btn btn-line">
              Back to products
            </a>
          </div>
        </Reveal>

        <Reveal delay={1}>
          <ul className="border-t border-white/10">
            {channels.map((channel) => (
              <li key={channel.label} className="border-b border-white/10">
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-16 items-center justify-between gap-4 py-4 transition-colors"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="font-display text-2xl font-semibold uppercase leading-none tracking-tight text-bone transition-colors group-hover:text-signal">
                      {channel.label}
                    </span>
                    <span className="mt-1 truncate text-sm text-steel">{channel.handle}</span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-steel">
                    {channel.note}
                    <span aria-hidden="true" className="sr-only">
                      {' '}
                      (opens in a new tab)
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
