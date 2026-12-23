import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';

export function ProductStrip({
  id,
  title,
  eyebrow,
  products,
}: {
  id: string;
  title: string;
  eyebrow: string;
  products: Product[];
}) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id} className="mt-16 border-t border-white/10 pt-10">
      <div className="flex items-end justify-between gap-4">
        <p className="flex items-center gap-3 font-display text-xs font-bold uppercase tracking-[0.18em] text-steel sm:text-sm">
          <span aria-hidden="true" className="slash-mark" />
          {eyebrow}
        </p>
        <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-steel tabular-nums">
          {String(products.length).padStart(2, '0')}{' '}
          {products.length === 1 ? 'item' : 'items'}
        </p>
      </div>
      <h2
        id={id}
        className="mt-3 font-display text-4xl font-semibold uppercase leading-none tracking-tight text-bone sm:text-5xl"
      >
        {title}
      </h2>

      <ul className="rail mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:gap-4 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
        {products.map((product, index) => (
          <li
            key={product.slug}
            className="w-[47%] shrink-0 snap-start sm:w-[42%] lg:w-auto"
          >
            <Reveal className="h-full" delay={index % 4}>
              <ProductCard product={product} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
