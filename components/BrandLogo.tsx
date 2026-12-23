import Image from 'next/image';

/**
 * The supplied logo is 2000x2000 with the artwork in alpha bounds
 * (93, 555) to (1842, 1315). The image is offset so only that band shows,
 * keeping the wrapper's height honest for layout.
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
      style={{ aspectRatio: '1749 / 760' }}
    >
      <Image
        src="/brand/logo.webp"
        alt=""
        width={2000}
        height={2000}
        priority={priority}
        sizes="(min-width: 640px) 136px, 112px"
        className="absolute h-auto max-w-none"
        style={{ width: '114.35%', left: '-5.32%', top: '-73%' }}
      />
    </span>
  );
}
