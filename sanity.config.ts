import { presentationTool } from 'sanity/presentation';
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { sanityEnv } from './sanity/env';
import { schemaTypes } from './sanity/schemaTypes';
import { structure } from './sanity/structure';

const siteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://snithwork64.vercel.app');

export default defineConfig({
  name: 'snithwork64',
  title: 'snithwork64',
  basePath: '/studio',
  projectId: sanityEnv.projectId || 'placeholder',
  dataset: sanityEnv.dataset,
  plugins: [
    structureTool({ structure }),
    presentationTool({
      previewUrl: {
        initial: siteOrigin,
        previewMode: { enable: '/api/draft-mode/enable' },
      },
    }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
});
