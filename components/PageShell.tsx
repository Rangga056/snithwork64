import type { ReactNode } from 'react';
import type { SiteSettings } from '@/lib/types';
import { Footer } from './Footer';
import { Marquee } from './Marquee';
import { Navbar } from './Navbar';
import { PageBackdrop } from './PageBackdrop';

/** Shared page frame for content pages: ticker, navbar, backdrop, footer. */
export function PageShell({
  site,
  children,
  mainClassName = '',
}: {
  site: SiteSettings;
  children: ReactNode;
  mainClassName?: string;
}) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <PageBackdrop />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Marquee items={site.marqueeTexts} />
      <Navbar site={site} />
      <main id="main" className={`flex-1 ${mainClassName}`.trim()}>
        {children}
      </main>
      <Footer site={site} />
    </div>
  );
}
