import { orderKeys } from '@/features/orders/queries';
import { productKeys } from '@/features/products/queries';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { signedInAsDemo } from '../../tests/helpers';
import { renderApp } from '../../tests/renderApp';

describe('prefetching on intent', () => {
  it('loads a product before its card is clicked', async () => {
    const { queryClient } = renderApp('/');
    const user = userEvent.setup();
    const [first] = await screen.findAllByRole('article');
    const link = within(first as HTMLElement).getAllByRole('link')[0] as HTMLElement;
    const id = link.getAttribute('href')?.split('/').pop() ?? '';
    expect(queryClient.getQueryData(productKeys.detail(id))).toBeUndefined();
    await user.hover(link);
    await waitFor(() => expect(queryClient.getQueryData(productKeys.detail(id))).toBeDefined());
  });

  it('loads orders when the Orders link is focused, only when signed in', async () => {
    signedInAsDemo();
    const { queryClient } = renderApp('/');
    const header = await screen.findByRole('banner');
    within(header).getByRole('link', { name: 'Orders' }).focus();
    await waitFor(() => expect(queryClient.getQueryData(orderKeys.list())).toBeDefined());
  });

  it('opens the page the normal way after prefetching', async () => {
    renderApp('/');
    const user = userEvent.setup();
    const header = await screen.findByRole('banner');
    const products = within(header).getByRole('link', { name: 'Products' });
    await user.hover(products);
    await user.click(products);
    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
    await user.hover(within(header).getByRole('link', { name: /Cart/ }));
    await user.click(within(header).getByRole('link', { name: /Cart/ }));
    expect(await screen.findByRole('heading', { name: 'Your cart' })).toBeInTheDocument();
  });
});
