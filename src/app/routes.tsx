import { redirectIfSignedIn, requireAuth, sessionLoader } from '@/features/auth/loaders';
import { orderLoader, ordersLoader } from '@/features/orders/loaders';
import { featuredLoader, productLoader, productsLoader } from '@/features/products/loaders';
import { AccountPage } from '@/pages/AccountPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OrderPage } from '@/pages/OrderPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { ProductPage } from '@/pages/ProductPage';
import { ProductsPage } from '@/pages/ProductsPage';
import { RegisterPage } from '@/pages/RegisterPage';
import type { RouteObject } from 'react-router';
import { RootLayout } from './RootLayout';
import { RouteError } from './RouteError';

export const routes: RouteObject[] = [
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
          { index: true, loader: featuredLoader, Component: HomePage },
          { path: 'products', loader: productsLoader, Component: ProductsPage },
          { path: 'products/:productId', loader: productLoader, Component: ProductPage },
          { path: 'cart', Component: CartPage },
          { path: 'login', loader: redirectIfSignedIn, Component: LoginPage },
          { path: 'register', loader: redirectIfSignedIn, Component: RegisterPage },
          {
            loader: requireAuth,
            children: [
              { path: 'checkout', Component: CheckoutPage },
              { path: 'orders', loader: ordersLoader, Component: OrdersPage },
              { path: 'orders/:orderId', loader: orderLoader, Component: OrderPage },
              { path: 'account', Component: AccountPage },
            ],
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
];
