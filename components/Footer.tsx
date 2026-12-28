import type { SiteSettings } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import { waHref } from '@/lib/whatsapp';
import { BrandLogo } from './BrandLogo';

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
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <a href="/" aria-label="snithwork64 home" className="inline-flex min-h-11 items-center">
            <BrandLogo seasonal={site.seasonal.christmasLogo} className="w-[104px]" />
          </a>
          <p className="text-sm text-steel">{site.footerText}</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-steel">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
            >
              {item.label}
            </a>
          ))}
          {CATEGORIES.map((category) => (
            <a
              key={category.slug}
              href={category.path}
              className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
            >
              {category.plural}
            </a>
          ))}
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-bone"
            >
              {social.label}
            </a>
          ))}
        </nav>

        <p className="text-xs text-steel">
          © {new Date().getFullYear()} {site.brandName}
        </p>
      </div>
    </footer>
  );
}
