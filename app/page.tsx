import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Marquee } from '@/components/Marquee';
import { Navbar } from '@/components/Navbar';
import { PageBackdrop } from '@/components/PageBackdrop';
import { ProductGrid } from '@/components/ProductGrid';
import { Reveal } from '@/components/Reveal';
import { Snowfall } from '@/components/Snowfall';
import { getProducts, getSiteSettings } from '@/lib/content';

export default async function HomePage() {
  const [site, products] = await Promise.all([getSiteSettings(), getProducts()]);

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <PageBackdrop />
      <Snowfall />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Marquee items={site.marqueeTexts} />
      <Navbar site={site} />

      <main id="main" className="flex-1">
        <Hero site={site} />

        <section
          id="products"
          aria-labelledby="products-title"
          className="border-b border-white/10 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="flex items-center gap-3 text-sm font-medium text-steel">
                    <span aria-hidden="true" className="slash-mark" />
                    Catalog · 1:64 scale
                  </p>
                  <h2
                    id="products-title"
                    className="mt-3 font-display text-5xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-6xl"
                  >
                    Parts, accessories, decals, and figures.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-steel md:text-right">
                  Browse by category. Open any product for photos, specs, and a WhatsApp order
                  line.
                </p>
              </div>
            </Reveal>

            <div className="mt-8">
              <ProductGrid products={products} />
            </div>
          </div>
        </section>

        <ContactSection site={site} />
      </main>

      <Footer site={site} />
    </div>
  );
}
