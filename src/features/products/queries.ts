import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { PAGE_SIZE, type ProductFilters, productsApi } from './api';

export const productKeys = {
  all: ['products'] as const,
  list: (filters: Required<ProductFilters>) => [...productKeys.all, 'list', filters] as const,
  featured: () => [...productKeys.all, 'featured'] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};

/** One key for "no filter", however it is written. */
const normalFilters = (filters: ProductFilters = {}): Required<ProductFilters> => ({
  q: filters.q ?? '',
  category: filters.category ?? '',
});

/** The catalogue, one page at a time, for the Products page. */
export const productsQuery = (filters: ProductFilters = {}) => {
  const normal = normalFilters(filters);
  return infiniteQueryOptions({
    queryKey: productKeys.list(normal),
    queryFn: ({ pageParam, signal }) =>
      productsApi.list(normal, { page: pageParam, limit: PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => last.nextPage ?? undefined,
  });
};

/** The first few items in stock, for the home page. */
export const featuredQuery = () =>
  queryOptions({
    queryKey: productKeys.featured(),
    queryFn: ({ signal }) => productsApi.list({}, { limit: 8 }, signal),
    select: (data) => data.products.filter((p) => p.stock > 0).slice(0, 4),
  });

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => productsApi.get(id, signal),
  });
