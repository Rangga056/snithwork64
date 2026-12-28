import { catalogPayload, parseCatalogQuery } from '@/lib/catalog';
import { getProducts } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = parseCatalogQuery(url.search);
  // Price bounds are hidden in the UI for now; ignore them like ProductGrid does.
  const query = { ...parsed, minPrice: null, maxPrice: null };
  const products = await getProducts();
  return Response.json(catalogPayload(products, query), {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
