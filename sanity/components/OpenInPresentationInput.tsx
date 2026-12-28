import { Button, Text } from '@sanity/ui';
import { useFormValue, type StringInputProps } from 'sanity';

function buildPresentationHref(basePath: string, slug: string): string {
  const origin = window.location.origin;
  const studioBase = window.location.pathname.startsWith('/studio') ? '/studio' : '';
  const previewUrl = `${origin}${basePath}/${slug}`;
  return `${origin}${studioBase}/presentation?preview=${encodeURIComponent(previewUrl)}`;
}

function OpenInPresentationButton({ basePath, slug }: { basePath: string; slug: string }) {
  if (!slug) {
    return (
      <Text size={1} muted>
        Add a slug first to open this item in Presentation.
      </Text>
    );
  }
  return (
    <Button
      as="a"
      href={buildPresentationHref(basePath, slug)}
      mode="default"
      tone="primary"
      text="Open in Presentation"
    />
  );
}

/** Visible button rendered in the product form (Structure and Presentation panels). */
export function ProductOpenInPresentationInput(_props: StringInputProps) {
  const slugValue = useFormValue(['slug', 'current']);
  const slug = typeof slugValue === 'string' ? slugValue.trim() : '';
  return <OpenInPresentationButton basePath="/products" slug={slug} />;
}

/** Visible button rendered in the guide form (Structure and Presentation panels). */
export function ArticleOpenInPresentationInput(_props: StringInputProps) {
  const slugValue = useFormValue(['slug', 'current']);
  const slug = typeof slugValue === 'string' ? slugValue.trim() : '';
  return <OpenInPresentationButton basePath="/guides" slug={slug} />;
}
