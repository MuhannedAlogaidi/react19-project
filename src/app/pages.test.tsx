import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { RouteError } from './RouteError';
import { lazyPage, pages } from './pages';

describe('lazy pages', () => {
  it('loads a page component', async () => {
    expect(typeof (await pages.notFound())).toBe('function');
  });

  it('turns a failed chunk into a page that shows the reload screen', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const load = lazyPage(() =>
      Promise.reject(new TypeError('Failed to fetch dynamically imported module: /x.js')),
    );
    const router = createMemoryRouter([
      { path: '/', lazy: { Component: load }, ErrorBoundary: RouteError },
    ]);
    render(<RouterProvider router={router} />);
    expect(
      await screen.findByRole('heading', { name: 'A new version is available' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });
});
