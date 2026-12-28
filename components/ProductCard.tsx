import Image from 'next/image';
import Link from 'next/link';
import { ViewTransition } from 'react';
import { CATEGORY_BY_SLUG } from '@/lib/categories';
import { formatIdr } from '@/lib/currency';
import type { Product } from '@/lib/types';
import { CategoryTag, StatusTag } from './StockTag';

export function ProductCard({ product }: { product: Product }) {
  const category = CATEGORY_BY_SLUG[product.category];
  const cover = product.images[0];
  const scale = product.scale;

  return (
    <article className="h-full">
      <Link
        href={`/products/${product.slug}`}
        className="group relative flex h-full flex-col overflow-hidden border border-white/12 bg-carbon-2 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-signal focus-visible:-translate-y-1 focus-visible:border-signal"
      >
        <ViewTransition name={`product-photo-${product.slug}`} share="morph" default="none">
        <div className="relative aspect-[4/3] overflow-hidden bg-carbon-3">
          {cover ? (
            <Image
              src={cover.src}
              alt={cover.alt}
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] group-focus-visible:scale-[1.045]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-steel">
              Photo coming soon
            </div>
          )}
          {product.images[1] && (
            <Image
              src={product.images[1].src}
              alt=""
              aria-hidden="true"
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 50vw"
              className="pointer-events-none hidden object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 md:block motion-reduce:transition-none"
            />
          )}

          <div className="absolute left-2.5 top-2.5 hidden sm:left-3 sm:top-3 sm:block">
            <CategoryTag category={product.category} />
          </div>
          <StatusTag
            status={product.status}
            compact
            className="absolute right-2 top-2 -rotate-2 origin-top-right sm:right-3 sm:top-3"
          />

          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[3px] w-0 bg-signal transition-[width] duration-300 ease-out group-hover:w-full group-focus-visible:w-full"
          />
        </div>
        </ViewTransition>

        <div className="flex flex-1 flex-col px-3 pb-3 pt-3 sm:px-4 sm:pb-4 sm:pt-4">
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <h3 className="break-words font-display text-lg font-semibold uppercase leading-[0.95] tracking-tight text-bone sm:text-2xl sm:leading-none">
              {product.name}
            </h3>
            {scale && (
              <span className="hidden shrink-0 sm:inline-block">
                <span className="stamp mt-0.5 text-steel" aria-label={`Scale ${scale}`}>
                  {scale}
                </span>
              </span>
            )}
          </div>

          <div className="mt-auto flex flex-col gap-0.5 pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pt-5">
            <span className="font-display text-[0.68rem] font-bold uppercase tracking-[0.14em] text-steel sm:text-xs sm:tracking-[0.18em]">
              {category.label}
            </span>
            {product.priceIdr != null ? (
              <span className="font-display text-base font-semibold uppercase leading-none tracking-tight text-bone sm:text-lg">
                {formatIdr(product.priceIdr)}
              </span>
            ) : (
              <span className="text-xs leading-snug text-steel sm:text-right sm:text-sm sm:leading-tight">
                Price to be announced
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
