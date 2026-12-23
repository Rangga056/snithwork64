import { createClient } from '@sanity/client';
import { sanityEnv } from '../env';

export const sanityClient = createClient({
  projectId: sanityEnv.projectId || 'placeholder',
  dataset: sanityEnv.dataset,
  apiVersion: sanityEnv.apiVersion,
  useCdn: false,
  perspective: 'published',
  token: process.env.SANITY_API_READ_TOKEN || undefined,
});
