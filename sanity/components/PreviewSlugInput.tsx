import { Suspense, useEffect, useRef } from 'react';
import type { SlugInputProps } from 'sanity';
import { usePresentationNavigate, usePresentationParams } from 'sanity/presentation';

function NavigateOnSlugChange({
  basePath,
  slug,
  currentPreview,
}: {
  basePath: string;
  slug: string;
  currentPreview: string;
}) {
  const navigate = usePresentationNavigate();
  const lastHref = useRef<string | null>(null);

  useEffect(() => {
    if (!slug) {
      lastHref.current = null;
      return;
    }
    const href = `${basePath}/${slug}`;
    let currentPath = '';
    if (currentPreview) {
      try {
        currentPath = new URL(currentPreview, window.location.origin).pathname;
      } catch {
        currentPath = '';
      }
    }
    const changedInForm = lastHref.current !== null && lastHref.current !== href;
    const outOfSyncOnMount = lastHref.current === null && Boolean(currentPath) && currentPath !== href;
    lastHref.current = href;
    if (!changedInForm && !outOfSyncOnMount) return;

    const timer = window.setTimeout(() => {
      try {
        navigate(href);
      } catch {
        // Presentation tool is not active in this pane.
      }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [basePath, slug, currentPreview, navigate]);

  return null;
}

function PreviewSlugField({ basePath, ...props }: SlugInputProps & { basePath: string }) {
  const presentationParams = usePresentationParams(false);
  const raw = props.value && typeof props.value === 'object' ? props.value.current : '';
  const slug = typeof raw === 'string' ? raw.trim() : '';
  const currentPreview =
    typeof presentationParams?.preview === 'string' ? presentationParams.preview : '';

  return (
    <>
      {props.renderDefault(props)}
      {presentationParams && slug ? (
        <NavigateOnSlugChange basePath={basePath} slug={slug} currentPreview={currentPreview} />
      ) : null}
    </>
  );
}

const SlugFallback = () => (
  <div
    aria-hidden="true"
    style={{ height: 44, width: '100%', border: '1px solid #555', opacity: 0.35 }}
  />
);

/** Slug input for products: keeps the Presentation preview URL in sync when the slug changes. */
export function ProductSlugInput(props: SlugInputProps) {
  return (
    <Suspense fallback={<SlugFallback />}>
      <PreviewSlugField {...props} basePath="/products" />
    </Suspense>
  );
}

/** Slug input for guides: keeps the Presentation preview URL in sync when the slug changes. */
export function ArticleSlugInput(props: SlugInputProps) {
  return (
    <Suspense fallback={<SlugFallback />}>
      <PreviewSlugField {...props} basePath="/guides" />
    </Suspense>
  );
}
