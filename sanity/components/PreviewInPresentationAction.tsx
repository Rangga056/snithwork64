import type { DocumentActionComponent } from 'sanity';

const basePaths: Record<string, string> = {
  product: '/products',
  article: '/guides',
};

/** Document action that opens the current draft in the Presentation tool (preview + editor). */
export const PreviewInPresentationAction: DocumentActionComponent = (props) => {
  const basePath = basePaths[props.type];
  if (!basePath) return null;
  const doc = (props.draft ?? props.published) as { slug?: { current?: string } } | null;
  const slug = doc?.slug?.current?.trim();
  if (!slug) return null;

  return {
    label: 'Open in Presentation',
    tone: 'primary',
    onHandle: () => {
      const origin = window.location.origin;
      const basePathName = window.location.pathname.startsWith('/studio') ? '/studio' : '';
      const previewUrl = `${origin}${basePath}/${slug}`;
      window.open(
        `${origin}${basePathName}/presentation?preview=${encodeURIComponent(previewUrl)}`,
        '_blank',
        'noopener,noreferrer',
      );
      props.onComplete();
    },
  };
};
