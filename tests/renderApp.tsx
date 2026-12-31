import { routes } from '@/app/routes';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { CartProvider } from '@/features/cart/CartContext';
import { render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';

/** Renders the whole app at a URL, the way a fresh page load would. */
export function renderApp(url = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  const view = render(
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>,
  );
  return { router, ...view };
}
