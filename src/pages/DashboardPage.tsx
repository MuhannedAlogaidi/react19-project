import { useAuth } from '@/features/auth/context/AuthContext';

export function DashboardPage() {
  const { state } = useAuth();
  if (state.status !== 'signed-in') return null;
  return (
    <section className="page" aria-labelledby="dashboard-title">
      <h1 id="dashboard-title">Dashboard</h1>
      <p>
        Signed in as <strong>{state.user.name}</strong> ({state.user.email}).
      </p>
      <p>Only signed-in users can open this page.</p>
    </section>
  );
}
