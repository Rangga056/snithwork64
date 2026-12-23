import { sanityEnv } from '../../../sanity/env';
import { StudioClient } from '../studio-client';
import { StudioSetup } from '../studio-setup';

export const dynamic = 'force-static';

export { metadata, viewport } from 'next-sanity/studio';

export default function StudioPage() {
  if (!sanityEnv.hasConfig) {
    return <StudioSetup />;
  }
  return <StudioClient />;
}
