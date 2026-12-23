export const apiVersion = '2025-01-01';

export const sanityEnv = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion,
  hasConfig: Boolean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID),
};
