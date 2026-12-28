import Image from 'next/image';

/**
 * Brand mark. The seasonal toggle in Sanity switches between the standard
 * logo and the Christmas artwork (calligraphy mark with Santa hat).
 */
export function BrandLogo({
  className = '',
  priority = false,
  seasonal = true,
}: {
  className?: string;
  priority?: boolean;
  seasonal?: boolean;
}) {
  const width = seasonal ? 623 : 1719;
  const height = seasonal ? 245 : 726;

  return (
    <span
      className={`relative block overflow-hidden ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        src={seasonal ? '/brand/logo-christmas.webp' : '/brand/logo-cropped.webp'}
        alt=""
        width={width}
        height={height}
        priority={priority}
        sizes="(min-width: 640px) 136px, 112px"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
