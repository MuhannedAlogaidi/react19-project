import { AppProviders } from '@/app/AppProviders';
import { createRoutes } from '@/app/routes';
import { createQueryClient } from '@/lib/queryClient';
import { render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';

/** Renders the whole app at a URL, the way a fresh page load would. */
export function renderApp(url = '/') {
  const queryClient = createQueryClient({ retry: false });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [url] });
  const view = render(
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { router, queryClient, ...view };
}
