import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { sanityClient } from '@/sanity/lib/client';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token) {
    return new Response(
      'Draft preview is not configured. Add SANITY_API_READ_TOKEN to the environment to preview drafts from Sanity Studio.',
      { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    );
  }
  const { GET: enable } = defineEnableDraftMode({
    client: sanityClient.withConfig({ token }),
  });
  return enable(request);
}
