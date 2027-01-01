import { api } from '@/lib/api';
import { ProductListSchema, ProductResponseSchema } from './schemas';

export interface ProductFilters {
  q?: string;
  category?: string;
}

export interface PageRequest {
  page?: number;
  limit?: number;
}

/** Products per page on the Products page. */
export const PAGE_SIZE = 24;

export const productsApi = {
  list: (filters: ProductFilters = {}, paging: PageRequest = {}, signal?: AbortSignal) => {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category) params.set('category', filters.category);
    if (paging.page && paging.page > 1) params.set('page', String(paging.page));
    if (paging.limit) params.set('limit', String(paging.limit));
    const query = params.size ? `?${params}` : '';
    return api.request(`/api/products${query}`, {
      schema: ProductListSchema,
      ...(signal && { signal }),
    });
  },

  get: (id: string, signal?: AbortSignal) =>
    api.request(`/api/products/${encodeURIComponent(id)}`, {
      schema: ProductResponseSchema,
      ...(signal && { signal }),
    }),
};
