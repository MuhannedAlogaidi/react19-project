import { redirectIfSignedIn, requireAuth, sessionLoader } from '@/features/auth/loaders';
import { orderLoader, ordersLoader } from '@/features/orders/loaders';
import { featuredLoader, productLoader, productsLoader } from '@/features/products/loaders';
import type { QueryClient } from '@tanstack/react-query';
import type { RouteObject } from 'react-router';
import { RootLayout } from './RootLayout';
import { RouteError } from './RouteError';
import { pages } from './pages';

/**
 * The app's routes. Loaders (small, in the main chunk) fill the query cache
 * while the page's own code chunk loads in parallel (`lazy`).
 */
export const createRoutes = (queryClient: QueryClient): RouteObject[] => [
  {
    id: 'root',
    path: '/',
    Component: RootLayout,
    loader: sessionLoader,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      {
        // Errors in a page show inside the layout, so the header stays.
        ErrorBoundary: RouteError,
        children: [
          { index: true, loader: featuredLoader(queryClient), lazy: { Component: pages.home } },
          {
            path: 'products',
            loader: productsLoader(queryClient),
            lazy: { Component: pages.products },
          },
          {
            path: 'products/:productId',
            loader: productLoader(queryClient),
            lazy: { Component: pages.product },
          },
          { path: 'cart', lazy: { Component: pages.cart } },
          { path: 'login', loader: redirectIfSignedIn, lazy: { Component: pages.login } },
          { path: 'register', loader: redirectIfSignedIn, lazy: { Component: pages.register } },
          {
            loader: requireAuth,
            children: [
              { path: 'checkout', lazy: { Component: pages.checkout } },
              {
                path: 'orders',
                loader: ordersLoader(queryClient),
                lazy: { Component: pages.orders },
              },
              {
                path: 'orders/:orderId',
                loader: orderLoader(queryClient),
                lazy: { Component: pages.order },
              },
              { path: 'account', lazy: { Component: pages.account } },
            ],
          },
          { path: '*', lazy: { Component: pages.notFound } },
        ],
      },
    ],
  },
];
