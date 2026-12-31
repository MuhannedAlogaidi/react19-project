import { RegisterForm } from '@/features/account/components/RegisterForm';
import { useAuth } from '@/features/auth/context/AuthContext';
import { safeRedirectTarget } from '@/features/auth/loaders';
import { Link, useNavigate, useSearchParams } from 'react-router';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return (
    <section className="page page--narrow" aria-labelledby="register-title">
      <h1 id="register-title">Create an account</h1>
      <RegisterForm
        onSubmit={register}
        onSuccess={() => navigate(safeRedirectTarget(params.get('redirectTo')), { replace: true })}
      />
      <p className="hint">
        Already have an account? <Link to={`/login?${params}`}>Sign in</Link>
      </p>
    </section>
  );
}
