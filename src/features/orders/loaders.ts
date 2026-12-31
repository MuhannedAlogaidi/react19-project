import { ApiError } from '@/lib/http';
import { type LoaderFunctionArgs, data } from 'react-router';
import { ordersApi } from './api';

export async function ordersLoader({ request }: LoaderFunctionArgs) {
  return ordersApi.list(request.signal);
}

export async function orderLoader({ request, params }: LoaderFunctionArgs) {
  try {
    return await ordersApi.get(params.orderId ?? '', request.signal);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw data(null, { status: 404, statusText: 'Order not found' });
    }
    throw error;
  }
}
