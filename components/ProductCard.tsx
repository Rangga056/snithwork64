import Image from 'next/image';
import { CATEGORY_BY_SLUG } from '@/lib/categories';
import { formatIdr } from '@/lib/currency';
import type { Product } from '@/lib/types';
import { CategoryTag, StatusTag } from './StockTag';

export function ProductCard({ product }: { product: Product }) {
  const category = CATEGORY_BY_SLUG[product.category];
  const cover = product.images[0];
  const scale = product.scale ?? '1:64';

  return (
    <article className="h-full">
      <a
        href={`/products/${product.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-[6px] border border-white/10 bg-carbon-2 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-signal focus-visible:-translate-y-1 focus-visible:border-signal"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-carbon-3">
          {cover ? (
            <Image
              src={cover.src}
              alt={cover.alt}
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 80vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] group-focus-visible:scale-[1.045]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-steel">
              Photo coming soon
            </div>
          )}

          <CategoryTag category={product.category} className="absolute left-3 top-3" />
          <StatusTag
            status={product.status}
            className="absolute right-3 top-3 -rotate-2 origin-top-right"
          />

          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[3px] w-0 bg-signal transition-[width] duration-300 ease-out group-hover:w-full group-focus-visible:w-full"
          />
        </div>

        <div className="flex flex-1 flex-col border-t border-white/10 px-4 pb-4 pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold uppercase leading-none tracking-tight text-bone">
              {product.name}
            </h3>
            <span className="stamp mt-0.5 shrink-0 text-steel" aria-label={`Scale ${scale}`}>
              {scale}
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-steel">
              {category.label}
            </span>
            {product.priceIdr != null ? (
              <span className="font-display text-lg font-semibold uppercase leading-none tracking-tight text-bone">
                {formatIdr(product.priceIdr)}
              </span>
            ) : (
              <span className="text-right text-sm leading-tight text-steel">
                Price to be announced
              </span>
            )}
          </div>
        </div>
      </a>
    </article>
  );
}
