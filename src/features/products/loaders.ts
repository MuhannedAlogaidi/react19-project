import { ApiError } from '@/lib/http';
import { type LoaderFunctionArgs, data } from 'react-router';
import { productsApi } from './api';

export async function productsLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q')?.trim() ?? '';
  const category = url.searchParams.get('category') ?? '';
  const result = await productsApi.list({ q, category }, request.signal);
  return { ...result, q, category };
}

export async function featuredLoader({ request }: LoaderFunctionArgs) {
  const { products } = await productsApi.list({}, request.signal);
  return { featured: products.filter((p) => p.stock > 0).slice(0, 4) };
}

export async function productLoader({ request, params }: LoaderFunctionArgs) {
  try {
    const { product } = await productsApi.get(params.productId ?? '', request.signal);
    return { product };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      throw data(null, { status: 404, statusText: 'Product not found' });
    }
    throw error;
  }
}
