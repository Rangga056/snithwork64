import Image from 'next/image';

/**
 * Seasonal Christmas logo (calligraphy mark with Santa hat), cropped to the
 * artwork bounds from the supplied 928x1112 asset. Original logo.webp is kept
 * in public/brand; swap the src below to revert after the holidays.
 */
export function BrandLogo({
  className = '',
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={`relative block overflow-hidden ${className}`}
      style={{ aspectRatio: '623 / 245' }}
    >
      <Image
        src="/brand/logo-christmas.webp"
        alt=""
        width={623}
        height={245}
        priority={priority}
        sizes="(min-width: 640px) 136px, 112px"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
