import type { ComponentType } from 'react';

/**
 * A page whose code chunk fails to load becomes a page that throws that
 * error, so the route's error boundary shows it (React Router would
 * otherwise show an empty page).
 */
export function lazyPage<P extends object>(load: () => Promise<ComponentType<P>>) {
  return () =>
    load().catch(
      (error: unknown) =>
        function ChunkFailed(): never {
          throw error;
        },
    );
}

/**
 * Every page is its own chunk, loaded the first time it is needed (or
 * earlier, when a link to it is hovered or focused). Calling a loader twice
 * is free: the browser keeps the module after the first import.
 */
export const pages = {
  home: lazyPage(() => import('@/pages/HomePage').then((m) => m.HomePage)),
  products: lazyPage(() => import('@/pages/ProductsPage').then((m) => m.ProductsPage)),
  product: lazyPage(() => import('@/pages/ProductPage').then((m) => m.ProductPage)),
  cart: lazyPage(() => import('@/pages/CartPage').then((m) => m.CartPage)),
  login: lazyPage(() => import('@/pages/LoginPage').then((m) => m.LoginPage)),
  register: lazyPage(() => import('@/pages/RegisterPage').then((m) => m.RegisterPage)),
  checkout: lazyPage(() => import('@/pages/CheckoutPage').then((m) => m.CheckoutPage)),
  orders: lazyPage(() => import('@/pages/OrdersPage').then((m) => m.OrdersPage)),
  order: lazyPage(() => import('@/pages/OrderPage').then((m) => m.OrderPage)),
  account: lazyPage(() => import('@/pages/AccountPage').then((m) => m.AccountPage)),
  notFound: lazyPage(() => import('@/pages/NotFoundPage').then((m) => m.NotFoundPage)),
};
