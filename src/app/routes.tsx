import { redirectIfSignedIn, requireAuth, sessionLoader } from '@/features/auth/loaders';
import { DashboardPage } from '@/pages/DashboardPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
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
      { index: true, Component: HomePage },
      { path: 'login', loader: redirectIfSignedIn, Component: LoginPage },
      {
        loader: requireAuth,
        children: [{ path: 'dashboard', Component: DashboardPage }],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
];
