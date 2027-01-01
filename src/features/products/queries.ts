import { queryOptions } from '@tanstack/react-query';
import { type ProductFilters, productsApi } from './api';

export const productKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => [...productKeys.all, 'list', filters] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};

export const productsQuery = (filters: ProductFilters = {}) => {
  // One key for "no filter", however it is written.
  const normal = { q: filters.q ?? '', category: filters.category ?? '' };
  return queryOptions({
    queryKey: productKeys.list(normal),
    queryFn: ({ signal }) => productsApi.list(normal, signal),
  });
};

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => productsApi.get(id, signal),
  });
