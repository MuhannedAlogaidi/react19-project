import { sessionStore } from '@/lib/session';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { signedInAsDemo } from '../../tests/helpers';
import { renderApp } from '../../tests/renderApp';
import { server } from '../../tests/server';
import { isChunkError } from './RouteError';

describe('loading states', () => {
  it('shows a skeleton while the product list loads', async () => {
    server.use(
      http.get('*/api/products', async () => {
        await delay(150);
        return HttpResponse.json({
          products: [],
          categories: [],
          total: 0,
          page: 1,
          nextPage: null,
        });
      }),
    );
    renderApp('/products');
    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(document.querySelector('.skeleton')).toBeInTheDocument();
    expect(await screen.findByText('No products match your search.')).toBeInTheDocument();
    expect(document.querySelector('.skeleton')).not.toBeInTheDocument();
  });
});

describe('error screens', () => {
  it('lets the visitor try again after a failed load', async () => {
    server.use(
      http.get('*/api/products', () => HttpResponse.json({ message: 'Down' }, { status: 503 })),
    );
    renderApp('/products');
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    server.use(
      http.get('*/api/products', () =>
        HttpResponse.json({ products: [], categories: [], total: 0, page: 1, nextPage: null }),
      ),
    );
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No products match your search.')).toBeInTheDocument();
  });

  it('says so when the server cannot be reached', async () => {
    server.use(http.get('*/api/products/:id', () => HttpResponse.error()));
    renderApp('/products/p_mug');
    expect(
      await screen.findByRole('heading', { name: 'You seem to be offline' }),
    ).toBeInTheDocument();
  });

  it('asks for a reload when a page chunk fails to load', () => {
    expect(isChunkError(new TypeError('Failed to fetch dynamically imported module: /a.js'))).toBe(
      true,
    );
    expect(isChunkError(new Error('boom'))).toBe(false);
    expect(isChunkError('text')).toBe(false);
  });
});

describe('toasts', () => {
  it('confirms sign out', async () => {
    signedInAsDemo();
    renderApp('/account');
    const header = await screen.findByRole('banner');
    await userEvent.setup().click(within(header).getByRole('button', { name: 'Sign out' }));
    const region = await screen.findByRole('region', { name: 'Notifications' });
    expect(await within(region).findByText('You are signed out.')).toBeInTheDocument();
  });

  it('says when the session ended on the server', async () => {
    signedInAsDemo();
    renderApp('/orders');
    expect(await screen.findByRole('heading', { name: 'Your orders' })).toBeInTheDocument();
    server.use(
      http.post('*/api/orders', () => HttpResponse.json({ message: 'No' }, { status: 401 })),
    );
    const { api } = await import('@/lib/api');
    const { OkResponseSchema } = await import('@/features/auth/schemas');
    await act(() =>
      api.request('/api/orders', { method: 'POST', schema: OkResponseSchema }).catch(() => {}),
    );
    expect(sessionStore.read()).toBeNull();
    expect(
      await screen.findByText('Your session has ended. Please sign in again.'),
    ).toBeInTheDocument();
  });

  it('keeps data on screen when a refresh fails, and can be dismissed', async () => {
    const { queryClient } = renderApp('/');
    const user = userEvent.setup();
    expect(await screen.findAllByRole('article')).toHaveLength(4);
    server.use(http.get('*/api/products', () => HttpResponse.json({ bad: true })));
    await act(() => queryClient.refetchQueries({ queryKey: ['products'] }));
    expect(screen.getAllByRole('article')).toHaveLength(4);
    const message = await screen.findByText(/Could not load the latest data/);
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(message).not.toBeInTheDocument());
  });
});
