import { useAuth } from '@/features/auth/context/AuthContext';
import { NavLink, Outlet, useNavigate, useNavigation } from 'react-router';

export function RootLayout() {
  const { state, logout } = useAuth();
  const navigate = useNavigate();
  const navigation = useNavigation();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app">
      <header className="app__header">
        <NavLink to="/" className="app__brand" end>
          React 19 App
        </NavLink>
        <nav className="app__nav" aria-label="Main">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
        </nav>
        <div className="app__account">
          {state.status === 'signed-in' ? (
            <>
              <span className="app__user">{state.user.name}</span>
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
      <main className="app__main" aria-busy={navigation.state === 'loading'}>
        <Outlet />
      </main>
    </div>
  );
}
