import { ordersQuery } from '@/features/orders/queries';
import { productQuery, productsQuery } from '@/features/products/queries';
import { sessionStore } from '@/lib/session';
import type { QueryClient } from '@tanstack/react-query';
import { pages } from './pages';

/**
 * Warms up a page before it is opened: its code and the data its loader
 * needs. Used when a link is hovered, focused or touched. Errors are
 * ignored here; the real navigation shows them.
 */
export const prefetch = {
  products: (queryClient: QueryClient) => {
    void pages.products();
    void queryClient.prefetchInfiniteQuery(productsQuery());
  },
  product: (queryClient: QueryClient, productId: string) => {
    void pages.product();
    void queryClient.prefetchQuery(productQuery(productId));
  },
  orders: (queryClient: QueryClient) => {
    void pages.orders();
    if (sessionStore.read()) void queryClient.prefetchQuery(ordersQuery());
  },
  cart: () => {
    void pages.cart();
  },
  checkout: () => {
    void pages.checkout();
  },
  account: () => {
    void pages.account();
  },
};
