import type { Metadata } from 'next';
import { Snowfall } from '@/components/Snowfall';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <main
      id="main"
      className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-16 text-center"
    >
      <Snowfall />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-carbon bg-cover bg-center opacity-50"
        style={{ backgroundImage: "url('/brand/backdrop.png')" }}
      />
      <p className="flex items-center gap-3 text-sm font-medium text-steel">
        <span aria-hidden="true" className="slash-mark" />
        404
      </p>
      <h1 className="mt-4 font-display text-6xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-8xl">
        This part is not in the catalog.
      </h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-steel">
        The page may have moved, or the product has not been added yet. Head back to the catalog
        to see what is listed.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a href="/#products" className="btn btn-signal">
          Back to catalog
        </a>
        <a href="/" className="btn btn-line">
          Go to home
        </a>
      </div>
    </main>
  );
}
