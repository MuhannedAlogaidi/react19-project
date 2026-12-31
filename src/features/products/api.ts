import { api } from '@/lib/api';
import { ProductListSchema, ProductResponseSchema } from './schemas';

export interface ProductFilters {
  q?: string;
  category?: string;
}

export const productsApi = {
  list: (filters: ProductFilters = {}, signal?: AbortSignal) => {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.category) params.set('category', filters.category);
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
