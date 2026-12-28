import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter, data } from 'react-router';
import { RouteError } from './RouteError';

function renderFailing(loader: () => unknown) {
  const router = createMemoryRouter([
    { path: '/', loader, Component: () => null, ErrorBoundary: RouteError },
  ]);
  render(<RouterProvider router={router} />);
}

describe('RouteError', () => {
  it('shows the status of a route error response', async () => {
    renderFailing(() => {
      throw data(null, { status: 503, statusText: 'Service Unavailable' });
    });
    expect(
      await screen.findByRole('heading', { name: '503 Service Unavailable' }),
    ).toBeInTheDocument();
  });

  it('shows a general title for other errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderFailing(() => {
      throw new Error('boom');
    });
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/');
  });
});
