import { useAuth } from '@/features/auth/context/AuthContext';
import { Link } from 'react-router';

export function HomePage() {
  const { state } = useAuth();
  return (
    <section className="page" aria-labelledby="home-title">
      <h1 id="home-title">Welcome</h1>
      <p>This is the V1 foundation. Pages and styles come next.</p>
      {state.status === 'signed-in' ? (
        <Link to="/dashboard" className="button button--primary">
          Open dashboard
        </Link>
      ) : (
        <Link to="/login" className="button button--primary">
          Sign in
        </Link>
      )}
    </section>
  );
}
