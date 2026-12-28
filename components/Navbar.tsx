'use client';

import { useEffect, useRef, useState } from 'react';
import type { SiteSettings } from '@/lib/types';
import { waLink } from '@/lib/whatsapp';
import { BrandLogo } from './BrandLogo';
import { CloseIcon, MenuIcon } from './icons';

const GENERAL_MESSAGE = "Hi snithwork64! I'd like to ask about your products.";

export function Navbar({ site }: { site: SiteSettings }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      const restoreTarget = previousFocus ?? menuButtonRef.current;
      restoreTarget?.focus?.();
    };
  }, [open]);

  const waHref = waLink(GENERAL_MESSAGE, site.contact.whatsappNumber);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled || open
          ? 'border-white/10 bg-carbon/95'
          : 'border-transparent bg-carbon/50'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="/"
          aria-label="snithwork64 home"
          className="inline-flex min-h-11 shrink-0 items-center"
        >
          <BrandLogo
            priority
            seasonal={site.seasonal.christmasLogo}
            className="w-[112px] sm:w-[136px]"
          />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          {site.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative inline-flex min-h-11 items-center text-sm font-medium text-steel transition-colors hover:text-bone"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-0 h-[2px] w-0 -skew-x-12 bg-signal transition-[width] duration-200 group-hover:w-full group-focus-visible:w-full"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-signal"
            >
              Chat on WhatsApp
            </a>
          </div>
          <div className="md:hidden">
            <button
              ref={menuButtonRef}
              type="button"
              className="icon-btn"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <MenuIcon width={20} height={20} />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-50 flex flex-col bg-carbon md:hidden"
        >
          <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
            <a href="/" aria-label="snithwork64 home" className="inline-flex min-h-11 items-center" onClick={() => setOpen(false)}>
              <BrandLogo className="w-[112px]" />
            </a>
            <button
              ref={closeButtonRef}
              type="button"
              className="icon-btn"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <CloseIcon width={20} height={20} />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex flex-col px-5 py-6">
            {site.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center border-b border-white/10 font-display text-3xl font-semibold uppercase tracking-[0.02em] text-bone transition-colors hover:text-signal"
              >
                {item.label}
              </a>
            ))}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="btn btn-signal mt-8 w-full"
            >
              Chat on WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
