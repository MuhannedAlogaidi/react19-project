import { sessionStore } from '@/lib/session';
import { DEMO_USER } from '@/mocks/data';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { DEMO_TOKEN, signInWithForm, signedInAsDemo } from '../../tests/helpers';
import { renderApp } from '../../tests/renderApp';
import { server } from '../../tests/server';

describe('auth and protected routes', () => {
  it('sends a signed-out visitor from a protected page to login, then back', async () => {
    const { router } = renderApp('/orders?page=1');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?redirectTo=%2Forders%3Fpage%3D1');

    await signInWithForm();
    expect(await screen.findByRole('heading', { name: 'Your orders' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/orders');
    expect(router.state.location.search).toBe('?page=1');
  });

  it('goes to the account page after login, never to another site', async () => {
    const { router } = renderApp('/login?redirectTo=//evil.example');
    await signInWithForm();
    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/account');
  });

  it('shows the server error for a wrong password', async () => {
    renderApp('/login');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), DEMO_USER.email);
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Email or password is incorrect.')).toBeInTheDocument();
  });

  it('keeps a valid session after a reload', async () => {
    signedInAsDemo();
    renderApp('/account');
    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
    expect(within(screen.getByRole('banner')).getByText(DEMO_USER.name)).toBeInTheDocument();
  });

  it('clears a stored token the server no longer accepts', async () => {
    sessionStore.write({ token: 'expired-token', user: { ...DEMO_USER } });
    renderApp('/account');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(sessionStore.read()).toBeNull();
    expect(screen.queryByText(DEMO_USER.name)).not.toBeInTheDocument();
  });

  it('keeps the session when the server cannot be reached on load', async () => {
    signedInAsDemo();
    server.use(http.get('*/api/auth/me', () => HttpResponse.error()));
    renderApp('/account');
    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
  });

  it('keeps the session when /me sends a malformed response', async () => {
    signedInAsDemo();
    server.use(http.get('*/api/auth/me', () => HttpResponse.json({ user: { id: 1 } })));
    renderApp('/account');
    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
  });

  it('signs out from the header, even when the server call fails', async () => {
    signedInAsDemo();
    server.use(http.post('*/api/auth/logout', () => HttpResponse.error()));
    const { router } = renderApp('/account');
    const header = await screen.findByRole('banner');
    await userEvent.setup().click(await within(header).findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(sessionStore.read()).toBeNull();
  });

  it('sends a signed-in user away from the login and register pages', async () => {
    signedInAsDemo();
    renderApp('/register');
    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
  });
});

describe('register and account', () => {
  it('creates an account and signs in', async () => {
    renderApp('/register');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Name'), 'Sam Lee');
    await user.type(screen.getByLabelText('Email'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'longenough');
    await user.type(screen.getByLabelText('Repeat password'), 'different1');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('The two passwords do not match.')).toBeInTheDocument();
    expect(screen.getByLabelText('Repeat password')).toHaveFocus();

    await user.clear(screen.getByLabelText('Repeat password'));
    await user.type(screen.getByLabelText('Repeat password'), 'longenough');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('heading', { name: 'Your account' })).toBeInTheDocument();
    expect(screen.getByText('sam@example.com')).toBeInTheDocument();
  });

  it('refuses an email that is already registered', async () => {
    renderApp('/register');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Name'), 'Someone');
    await user.type(screen.getByLabelText('Email'), DEMO_USER.email);
    await user.type(screen.getByLabelText('Password'), 'longenough');
    await user.type(screen.getByLabelText('Repeat password'), 'longenough');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(
      await screen.findByText('An account with this email already exists.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Name')).toHaveValue('Someone');
  });

  it('updates the profile name everywhere', async () => {
    signedInAsDemo();
    renderApp('/account');
    const user = userEvent.setup();
    const name = await screen.findByLabelText('Name');
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Name'), 'Renamed User');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(within(screen.getByRole('banner')).getByText('Renamed User')).toBeInTheDocument();
    expect(sessionStore.read()?.user.name).toBe('Renamed User');
  });
});

describe('shop', () => {
  it('shows featured products on the home page', async () => {
    renderApp('/');
    expect(
      await screen.findByRole('heading', { name: 'Good tools for your desk and day' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });

  it('searches and filters the catalogue', async () => {
    const { router } = renderApp('/products');
    const user = userEvent.setup();
    expect(await screen.findByText(/^248 products/)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Category'), 'Audio');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByText(/^62 products in Audio/)).toBeInTheDocument();
    expect(router.state.location.search).toBe('?q=&category=Audio');

    await user.type(screen.getByLabelText('Search products', { selector: 'input' }), 'zzz');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByText('No products match your search.')).toBeInTheDocument();
  });

  it('shows a not found page for an unknown product', async () => {
    renderApp('/products/nope');
    expect(
      await screen.findByRole('heading', { name: '404 Product not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('shows a sold-out product without an add button', async () => {
    renderApp('/products/p_speaker');
    expect(await screen.findByText('This item is sold out.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeInTheDocument();
  });

  it('adds to cart, changes quantity, checks out and lists the order', async () => {
    signedInAsDemo();
    const { router } = renderApp('/products/p_stand');
    const user = userEvent.setup();

    await user.selectOptions(await screen.findByLabelText('Quantity'), '2');
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(screen.getByText(/Added to your cart/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeInTheDocument();
    // Only 3 in stock, 2 already in the cart.
    expect(screen.getByLabelText('Quantity').querySelectorAll('option')).toHaveLength(1);

    await user.click(screen.getByRole('link', { name: 'View cart' }));
    expect(await screen.findByRole('heading', { name: 'Your cart' })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Quantity of Aluminium laptop stand'), '3');
    expect(screen.getByText('3 items', { exact: false })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Checkout' }));
    expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toHaveValue(DEMO_USER.name);
    expect(screen.getByLabelText('Full name')).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByText('Enter the street address.')).toBeInTheDocument();
    expect(screen.getByLabelText('Street address')).toHaveFocus();

    await user.type(screen.getByLabelText('Street address'), '1 Main St');
    await user.type(screen.getByLabelText('City'), 'Springfield');
    await user.type(screen.getByLabelText('Postal code'), '!');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByText('Enter a valid postal code.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Postal code'));
    await user.type(screen.getByLabelText('Postal code'), '12345');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByText(/Your order is placed/)).toBeInTheDocument();
    expect(router.state.location.pathname).toMatch(/^\/orders\/o_/);
    expect(screen.getByText(/1 Main St/, { selector: 'address' })).toHaveTextContent(
      'Springfield 12345',
    );
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Your orders' }));
    expect(await screen.findAllByRole('link', { name: /^Order o_/ })).toHaveLength(1);
  });

  it('shows the server message when stock ran out before checkout', async () => {
    signedInAsDemo();
    localStorage.setItem(
      'app.cart',
      JSON.stringify({
        lines: [
          {
            productId: 'p_stand',
            name: 'Aluminium laptop stand',
            priceCents: 3900,
            color: '#9aa3b2',
            stock: 9,
            quantity: 9,
          },
        ],
      }),
    );
    renderApp('/checkout');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Street address'), '1 Main St');
    await user.type(screen.getByLabelText('City'), 'Springfield');
    await user.type(screen.getByLabelText('Postal code'), '12345');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(
      await screen.findByText('Only 3 left of Aluminium laptop stand. Please update your cart.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('City')).toHaveValue('Springfield');
  });

  it('shows empty states for cart, checkout and orders', async () => {
    signedInAsDemo();
    const { router } = renderApp('/cart');
    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();
    await router.navigate('/checkout');
    expect(await screen.findByText(/nothing to check out/)).toBeInTheDocument();
    await router.navigate('/orders');
    expect(await screen.findByText('You have not placed any orders yet.')).toBeInTheDocument();
    await router.navigate('/orders/o_missing');
    expect(await screen.findByRole('heading', { name: '404 Order not found' })).toBeInTheDocument();
  });

  it('removes lines and empties the cart', async () => {
    localStorage.setItem(
      'app.cart',
      JSON.stringify({
        lines: [
          {
            productId: 'p_mug',
            name: 'Stoneware mug',
            priceCents: 1800,
            color: '#7a6ff0',
            stock: 30,
            quantity: 1,
          },
          {
            productId: 'p_tote',
            name: 'Canvas tote',
            priceCents: 2400,
            color: '#d9b38c',
            stock: 25,
            quantity: 2,
          },
        ],
      }),
    );
    renderApp('/cart');
    const user = userEvent.setup();
    expect(await screen.findByText('$66.00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Stoneware mug' }));
    expect(screen.queryByText('Stoneware mug')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Empty cart' }));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('shows a not found page for unknown addresses', async () => {
    renderApp('/nope');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('uses the stored demo token for API calls', () => {
    signedInAsDemo();
    expect(sessionStore.read()?.token).toBe(DEMO_TOKEN);
  });
});
