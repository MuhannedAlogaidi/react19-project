import { AppSkeleton } from '@/components/Skeletons';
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
    HydrateFallback: AppSkeleton,
    children: [
      {
        // Each page has its own error boundary too; this one catches the rest.
        // Errors show inside the layout, so the header stays.
        ErrorBoundary: RouteError,
        children: [
          {
            index: true,
            loader: featuredLoader(queryClient),
            lazy: { Component: pages.home },
            ErrorBoundary: RouteError,
          },
          {
            path: 'products',
            loader: productsLoader(queryClient),
            lazy: { Component: pages.products },
            ErrorBoundary: RouteError,
          },
          {
            path: 'products/:productId',
            loader: productLoader(queryClient),
            lazy: { Component: pages.product },
            ErrorBoundary: RouteError,
          },
          { path: 'cart', lazy: { Component: pages.cart }, ErrorBoundary: RouteError },
          {
            path: 'login',
            loader: redirectIfSignedIn,
            lazy: { Component: pages.login },
            ErrorBoundary: RouteError,
          },
          {
            path: 'register',
            loader: redirectIfSignedIn,
            lazy: { Component: pages.register },
            ErrorBoundary: RouteError,
          },
          {
            loader: requireAuth,
            children: [
              { path: 'checkout', lazy: { Component: pages.checkout }, ErrorBoundary: RouteError },
              {
                path: 'orders',
                loader: ordersLoader(queryClient),
                lazy: { Component: pages.orders },
                ErrorBoundary: RouteError,
              },
              {
                path: 'orders/:orderId',
                loader: orderLoader(queryClient),
                lazy: { Component: pages.order },
                ErrorBoundary: RouteError,
              },
              { path: 'account', lazy: { Component: pages.account }, ErrorBoundary: RouteError },
            ],
          },
          { path: '*', lazy: { Component: pages.notFound }, ErrorBoundary: RouteError },
        ],
      },
    ],
  },
];
