import { presentationTool } from 'sanity/presentation';
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { PreviewInPresentationAction } from './sanity/components/PreviewInPresentationAction';
import { sanityEnv } from './sanity/env';
import { schemaTypes } from './sanity/schemaTypes';
import { structure } from './sanity/structure';

// In the browser, preview the origin the Studio is actually running on
// (localhost during dev, the deployed domain in production). NEXT_PUBLIC_SITE_URL
// is the fallback when the Studio is rendered without a browser window.
const siteOrigin =
  (typeof window !== 'undefined' ? window.location.origin : '') ||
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
      resolve: {
        mainDocuments: [
          {
            route: '/products/:slug',
            filter: '_type == "product" && slug.current == $slug',
            params: ({ params }) => ({ slug: params.slug }),
          },
          {
            route: '/guides/:slug',
            filter: '_type == "article" && slug.current == $slug',
            params: ({ params }) => ({ slug: params.slug }),
          },
          {
            route: ['/', '/how-to-order', '/guides', '/parts', '/accessories', '/decals', '/figures'],
            type: 'siteSettings',
          },
        ],
        locations: {
          product: {
            select: { name: 'name', slug: 'slug.current' },
            resolve: (doc) =>
              doc?.slug
                ? {
                    locations: [
                      { title: String(doc.name || doc.slug), href: `/products/${doc.slug}` },
                    ],
                  }
                : null,
          },
          article: {
            select: { title: 'title', slug: 'slug.current' },
            resolve: (doc) =>
              doc?.slug
                ? {
                    locations: [
                      { title: String(doc.title || doc.slug), href: `/guides/${doc.slug}` },
                    ],
                  }
                : null,
          },
          siteSettings: {
            select: {},
            resolve: () => ({
              locations: [
                { title: 'Home', href: '/' },
                { title: 'How to order', href: '/how-to-order' },
              ],
            }),
          },
        },
      },
    }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
  document: {
    actions: (previous, { schemaType }) =>
      schemaType === 'product' || schemaType === 'article'
        ? [...previous, PreviewInPresentationAction]
        : previous,
  },
});
