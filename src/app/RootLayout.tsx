import { useAuth } from '@/features/auth/context/AuthContext';
import { useCartCount } from '@/features/cart/cartStore';
import { NavLink, Outlet, useNavigate, useNavigation } from 'react-router';

export function RootLayout() {
  const { state, logout } = useAuth();
  const count = useCartCount();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';

  async function handleLogout() {
    await logout();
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
          <NavLink to="/products">Products</NavLink>
          {state.status === 'signed-in' ? <NavLink to="/orders">Orders</NavLink> : null}
          <NavLink to="/cart" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            Cart{count > 0 ? <span className="count">{count}</span> : null}
          </NavLink>
        </nav>
        <div className="app__account">
          {state.status === 'signed-in' ? (
            <>
              <NavLink to="/account" className="app__user">
                {state.user.name}
              </NavLink>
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
        <p>V1 · demo store · prices in USD</p>
      </footer>
    </div>
  );
}
