import type { SiteSettings } from '@/lib/types';
import { waLink } from '@/lib/whatsapp';
import { HeadlineReveal } from './HeadlineReveal';
import { HeroCarousel } from './HeroCarousel';

export function Hero({ site }: { site: SiteSettings }) {
  const waHref = waLink(
    "Hi snithwork64! I'd like to ask about your products.",
    site.contact.whatsappNumber,
  );

  return (
    <HeroCarousel slides={site.heroSlides}>
      <div className="max-w-3xl">
        <p className="flex items-center gap-3 text-sm font-medium text-steel">
          <span aria-hidden="true" className="slash-mark" />
          {site.copy.heroEyebrow}
        </p>

        <h1
          id="hero-title"
          className="mt-5 font-display text-[clamp(3.7rem,10.5vw,8.25rem)] font-bold uppercase leading-[0.83] tracking-[-0.01em] text-bone"
        >
          <HeadlineReveal text={site.heroHeadline} />
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-bone/80 sm:text-lg">
          {site.heroSubheadline}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="#products" className="btn btn-signal">
            {site.copy.heroPrimaryCta}
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-line"
          >
            {site.copy.heroSecondaryCta}
          </a>
        </div>

        <p className="mt-6 text-sm text-steel">{site.copy.heroNote}</p>
      </div>
    </HeroCarousel>
  );
}
