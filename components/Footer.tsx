import type { SiteSettings } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import { waHref } from '@/lib/whatsapp';
import { BrandLogo } from './BrandLogo';

const LINK_CLASS =
  'inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone focus-visible:text-bone';

export function Footer({ site }: { site: SiteSettings }) {
  const socials = [
    { label: 'Facebook', href: site.contact.facebook },
    { label: 'Instagram', href: site.contact.instagram },
    { label: 'TikTok', href: site.contact.tiktok },
    { label: 'Shopee', href: site.contact.shopee },
    { label: 'WhatsApp', href: waHref(site.contact.whatsappNumber) },
  ];

  return (
    <footer className="border-t border-white/10 bg-carbon/80">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex min-w-0 items-center gap-4">
            <a
              href="/"
              aria-label="snithwork64 home"
              className="inline-flex min-h-11 shrink-0 items-center"
            >
              <BrandLogo seasonal={site.seasonal.christmasLogo} className="w-[104px]" />
            </a>
            <p className="min-w-0 text-sm leading-snug text-steel">{site.footerText}</p>
          </div>

          <p className="shrink-0 text-xs text-steel">
            © {new Date().getFullYear()} {site.brandName}
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-0 border-t border-white/10 pt-3 text-sm text-steel sm:gap-x-6"
        >
          {site.nav.map((item) => (
            <a key={item.href} href={item.href} className={LINK_CLASS}>
              {item.label}
            </a>
          ))}
          {CATEGORIES.map((category) => (
            <a key={category.slug} href={category.path} className={LINK_CLASS}>
              {category.plural}
            </a>
          ))}
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASS}
            >
              {social.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
