import { api } from '@/lib/api';
import { OrderListSchema, OrderResponseSchema, type Shipping } from './schemas';

export interface NewOrder {
  items: { productId: string; quantity: number }[];
  shipping: Shipping;
}

export const ordersApi = {
  list: (signal?: AbortSignal) =>
    api.request('/api/orders', { schema: OrderListSchema, ...(signal && { signal }) }),

  get: (id: string, signal?: AbortSignal) =>
    api.request(`/api/orders/${encodeURIComponent(id)}`, {
      schema: OrderResponseSchema,
      ...(signal && { signal }),
    }),

  create: (order: NewOrder) =>
    api.request('/api/orders', { method: 'POST', body: order, schema: OrderResponseSchema }),
};
