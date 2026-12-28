'use client';

import { useRouter } from 'next/navigation';
import { VisualEditing, type VisualEditingProps } from 'next-sanity/visual-editing';
import { useCallback } from 'react';

/**
 * Wraps next-sanity VisualEditing with a refresh handler that also refreshes
 * on Presentation mutations (the default handler ignores "mutation" events).
 */
export function PreviewVisualEditing() {
  const router = useRouter();

  const refresh = useCallback<NonNullable<VisualEditingProps['refresh']>>(
    async () => {
      router.refresh();
      await new Promise((resolve) => setTimeout(resolve, 1000));
    },
    [router],
  );

  return <VisualEditing refresh={refresh} />;
}
