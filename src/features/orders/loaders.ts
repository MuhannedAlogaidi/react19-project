import { ApiError } from '@/lib/http';
import type { QueryClient } from '@tanstack/react-query';
import { type LoaderFunctionArgs, data } from 'react-router';
import { orderQuery, ordersQuery } from './queries';

export const ordersLoader = (queryClient: QueryClient) => async () => {
  await queryClient.ensureQueryData(ordersQuery());
  return null;
};

export const orderLoader =
  (queryClient: QueryClient) =>
  async ({ params }: LoaderFunctionArgs) => {
    const orderId = params.orderId ?? '';
    try {
      await queryClient.ensureQueryData(orderQuery(orderId));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        throw data(null, { status: 404, statusText: 'Order not found' });
      }
      throw error;
    }
    return { orderId };
  };
