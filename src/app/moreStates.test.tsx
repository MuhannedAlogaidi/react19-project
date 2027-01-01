import { orderKeys } from '@/features/orders/queries';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { signedInAsDemo } from '../../tests/helpers';
import { renderApp } from '../../tests/renderApp';
import { server } from '../../tests/server';

/** Real-looking row heights, so the list does not load every page at once. */
function tallRows() {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('vgrid__row') ? 320 : 0;
  });
}

describe('more page states', () => {
  it('loads the next page with the Load more button', async () => {
    tallRows();
    renderApp('/products');
    expect(await screen.findByText('248 products, showing 24')).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Load more' }));
    expect(await screen.findByText('248 products, showing 48')).toBeInTheDocument();
  });

  it('counts a single match in the singular', async () => {
    renderApp('/products?q=arc%20desk');
    expect(await screen.findByText('1 product for "arc desk"')).toBeInTheDocument();
  });

  it('shows a skeleton while orders load, then an order without the thank-you note', async () => {
    signedInAsDemo();
    const { router } = renderApp('/products/p_mug');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Add to cart' }));
    await router.navigate('/checkout');
    await user.type(await screen.findByLabelText('Street address'), '1 Main St');
    await user.type(screen.getByLabelText('City'), 'Springfield');
    await user.type(screen.getByLabelText('Postal code'), '12345');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByText(/Your order is placed/)).toBeInTheDocument();
    const orderPath = router.state.location.pathname;

    server.use(
      http.get('*/api/orders', async () => {
        await delay(100);
        return HttpResponse.json({ orders: [] });
      }),
    );
    await router.navigate('/orders');
    expect(await screen.findByRole('heading', { name: 'Your orders' })).toBeInTheDocument();
    expect(document.querySelector('.lines .skeleton')).toBeInTheDocument();
    expect(await screen.findByText('You have not placed any orders yet.')).toBeInTheDocument();

    await router.navigate(orderPath);
    expect(await screen.findByRole('heading', { name: /^Order o_/ })).toBeInTheDocument();
    expect(screen.queryByText(/Your order is placed/)).not.toBeInTheDocument();
  });

  it('does not prefetch orders for a visitor who is signed out', async () => {
    const { queryClient } = renderApp('/');
    const header = await screen.findByRole('banner');
    expect(within(header).queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument();
    const { prefetch } = await import('./prefetch');
    prefetch.orders(queryClient);
    expect(queryClient.getQueryState(orderKeys.list())).toBeUndefined();
  });

  it('reloads the page from the new version screen', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const reload = vi.fn();
    vi.stubGlobal('location', { ...window.location, reload });
    const { render } = await import('@testing-library/react');
    const { RouterProvider, createMemoryRouter } = await import('react-router');
    const { RouteError } = await import('./RouteError');
    const router = createMemoryRouter([
      {
        path: '/',
        loader: () => {
          throw new TypeError('Failed to fetch dynamically imported module: /x.js');
        },
        Component: () => null,
        ErrorBoundary: RouteError,
      },
    ]);
    render(<RouterProvider router={router} />);
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Reload' }));
    expect(reload).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
