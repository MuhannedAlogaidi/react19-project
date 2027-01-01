import { ApiError } from '@/lib/http';
import type { QueryClient } from '@tanstack/react-query';
import { type LoaderFunctionArgs, data } from 'react-router';
import { featuredQuery, productQuery, productsQuery } from './queries';

/** Reads the search and category from the address. */
export function readProductFilters(request: Request) {
  const url = new URL(request.url);
  return {
    q: url.searchParams.get('q')?.trim() ?? '',
    category: url.searchParams.get('category') ?? '',
  };
}

export const productsLoader =
  (queryClient: QueryClient) =>
  async ({ request }: LoaderFunctionArgs) => {
    const filters = readProductFilters(request);
    // Not awaited: the page opens at once and shows a skeleton until the list arrives.
    void queryClient.prefetchInfiniteQuery(productsQuery(filters));
    return filters;
  };

export const featuredLoader = (queryClient: QueryClient) => () => {
  void queryClient.prefetchQuery(featuredQuery());
  return null;
};

export const productLoader =
  (queryClient: QueryClient) =>
  async ({ params }: LoaderFunctionArgs) => {
    const productId = params.productId ?? '';
    try {
      await queryClient.ensureQueryData(productQuery(productId));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        throw data(null, { status: 404, statusText: 'Product not found' });
      }
      throw error;
    }
    return { productId };
  };
