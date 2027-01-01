import { productKeys } from '@/features/products/queries';
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { type NewOrder, ordersApi } from './api';

export const orderKeys = {
  all: ['orders'] as const,
  list: () => [...orderKeys.all, 'list'] as const,
  detail: (id: string) => [...orderKeys.all, 'detail', id] as const,
};

export const ordersQuery = () =>
  queryOptions({
    queryKey: orderKeys.list(),
    queryFn: ({ signal }) => ordersApi.list(signal),
  });

export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: orderKeys.detail(id),
    queryFn: ({ signal }) => ordersApi.get(id, signal),
  });

/** Places an order. Stock and the order list change on the server, so both refresh. */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: NewOrder) => ordersApi.create(order),
    onSuccess: async (result) => {
      queryClient.setQueryData(orderQuery(result.order.id).queryKey, result);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.list() }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
    },
  });
}
