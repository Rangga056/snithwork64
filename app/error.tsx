'use client';

import { Snowfall } from '@/components/Snowfall';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center">
      <Snowfall />
      <p className="flex items-center gap-3 text-sm font-medium text-steel">
        <span aria-hidden="true" className="slash-mark" />
        Error
      </p>
      <h1 className="mt-4 font-display text-6xl font-bold uppercase leading-[0.88] tracking-tight text-bone sm:text-7xl">
        Something went wrong.
      </h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-steel">
        This page could not be loaded. Try again, or go back to the catalog.
      </p>
      {error.digest && <p className="mt-2 text-xs text-steel">Reference: {error.digest}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="btn btn-signal">
          Try again
        </button>
        <a href="/#products" className="btn btn-line">
          Back to catalog
        </a>
      </div>
    </main>
  );
}
