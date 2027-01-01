import { PrefetchLink } from '@/components/PrefetchLink';
import { Toaster } from '@/components/Toaster';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useCartCount } from '@/features/cart/cartStore';
import { toast } from '@/features/ui/toastStore';
import { useQueryClient } from '@tanstack/react-query';
import { NavLink, Outlet, useNavigate, useNavigation } from 'react-router';
import { prefetch } from './prefetch';

export function RootLayout() {
  const { state, logout } = useAuth();
  const count = useCartCount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';

  async function handleLogout() {
    await logout();
    toast('You are signed out.', 'ok');
    navigate('/login', { replace: true });
  }

  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="app__header">
        <NavLink to="/" className="app__brand" end>
          React 19 App
        </NavLink>
        <nav className="app__nav" aria-label="Main">
          <NavLink to="/" end>
            Home
          </NavLink>
          <PrefetchLink to="/products" onIntent={() => prefetch.products(queryClient)}>
            Products
          </PrefetchLink>
          {state.status === 'signed-in' ? (
            <PrefetchLink to="/orders" onIntent={() => prefetch.orders(queryClient)}>
              Orders
            </PrefetchLink>
          ) : null}
          <PrefetchLink
            to="/cart"
            onIntent={prefetch.cart}
            aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            Cart{count > 0 ? <span className="count">{count}</span> : null}
          </PrefetchLink>
        </nav>
        <div className="app__account">
          {state.status === 'signed-in' ? (
            <>
              <PrefetchLink to="/account" className="app__user" onIntent={prefetch.account}>
                {state.user.name}
              </PrefetchLink>
              <button type="button" className="button" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className="button">
              Sign in
            </NavLink>
          )}
        </div>
      </header>
      <div className={loading ? 'progress progress--on' : 'progress'} aria-hidden="true" />
      <main id="main" className="app__main" aria-busy={loading}>
        <Outlet />
      </main>
      <footer className="app__footer">
        <p>V2 · demo store · prices in USD</p>
      </footer>
      <Toaster />
    </div>
  );
}
