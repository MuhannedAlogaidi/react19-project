import { orderKeys } from '@/features/orders/queries';
import { productKeys } from '@/features/products/queries';
import { sessionStore } from '@/lib/session';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { signedInAsDemo } from '../../tests/helpers';
import { renderApp } from '../../tests/renderApp';
import { server } from '../../tests/server';

describe('server state cache', () => {
  it('serves a page it has already loaded from the cache', async () => {
    let calls = 0;
    server.events.on('request:start', ({ request }) => {
      const url = new URL(request.url);
      if (url.pathname === '/api/products' && !url.searchParams.has('page')) calls += 1;
    });
    const { router } = renderApp('/products');
    expect(await screen.findByText(/^248 products/)).toBeInTheDocument();
    await router.navigate('/cart');
    await router.navigate('/products');
    expect(await screen.findByText(/^248 products/)).toBeInTheDocument();
    expect(calls).toBe(1);
    server.events.removeAllListeners();
  });

  it('drops cached orders when the account signs out', async () => {
    signedInAsDemo();
    const { router, queryClient } = renderApp('/orders');
    expect(await screen.findByRole('heading', { name: 'Your orders' })).toBeInTheDocument();
    expect(queryClient.getQueryData(orderKeys.list())).toBeDefined();
    await router.navigate('/');
    sessionStore.clear();
    await waitFor(() => expect(queryClient.getQueryData(orderKeys.list())).toBeUndefined());
  });

  it('refreshes stock after an order is placed', async () => {
    signedInAsDemo();
    const { queryClient } = renderApp('/products/p_stand');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Add to cart' }));
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    await user.click(await screen.findByRole('link', { name: 'Checkout' }));
    await user.type(await screen.findByLabelText('Street address'), '1 Main St');
    await user.type(screen.getByLabelText('City'), 'Springfield');
    await user.type(screen.getByLabelText('Postal code'), '12345');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByText(/Your order is placed/)).toBeInTheDocument();
    expect(queryClient.getQueryState(productKeys.detail('p_stand'))?.isInvalidated).toBe(true);
  });

  it('shows the error page when the catalogue cannot load', async () => {
    server.use(http.get('*/api/products', () => HttpResponse.json({ oops: true })));
    renderApp('/products');
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
  });
});
