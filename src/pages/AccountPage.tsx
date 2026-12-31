import { ProfileForm } from '@/features/account/components/ProfileForm';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Link } from 'react-router';

export function AccountPage() {
  const { state, updateProfile } = useAuth();
  if (state.status !== 'signed-in') return null;
  return (
    <section className="page page--narrow" aria-labelledby="account-title">
      <h1 id="account-title">Your account</h1>
      <p>
        Signed in as <strong>{state.user.email}</strong>.
      </p>
      <h2>Profile</h2>
      <ProfileForm name={state.user.name} onSubmit={updateProfile} />
      <h2>Orders</h2>
      <p>
        <Link to="/orders">See your orders</Link>
      </p>
    </section>
  );
}
