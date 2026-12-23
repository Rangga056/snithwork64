import { CATEGORY_BY_SLUG } from '@/lib/categories';
import { STATUS_LABEL } from '@/lib/status';
import type { CategorySlug, ProductStatus } from '@/lib/types';

const STATUS_TONE: Record<ProductStatus, string> = {
  coming_soon: 'bg-signal text-carbon',
  ready: 'bg-bone text-carbon',
  preorder: 'bg-carbon text-bone ring-1 ring-inset ring-bone/70',
  sold: 'bg-carbon/90 text-steel ring-1 ring-inset ring-white/25',
};

export function StatusTag({
  status,
  className = '',
  compact = false,
}: {
  status: ProductStatus;
  className?: string;
  compact?: boolean;
}) {
  const size = compact
    ? 'px-1.5 text-[0.64rem] tracking-[0.1em] sm:px-2.5 sm:text-[0.78rem] sm:tracking-[0.14em]'
    : 'px-2.5 text-[0.78rem] tracking-[0.14em]';

  return (
    <span
      className={`tag-cut inline-flex items-center py-1 font-display font-bold uppercase leading-none ${size} ${STATUS_TONE[status]} ${className}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function CategoryTag({
  category,
  className = '',
}: {
  category: CategorySlug;
  className?: string;
}) {
  return (
    <span
      className={`tag-cut inline-flex items-center gap-2 bg-carbon/85 px-2.5 py-1.5 font-display text-xs font-bold uppercase leading-none tracking-[0.16em] text-bone ${className}`}
    >
      <span aria-hidden="true" className="slash-mark h-3" />
      {CATEGORY_BY_SLUG[category].label}
    </span>
  );
}
