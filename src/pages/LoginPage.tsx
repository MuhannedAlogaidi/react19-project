import { LoginForm, type LoginFormHandle } from '@/features/auth/components/LoginForm';
import { useAuth } from '@/features/auth/context/AuthContext';
import { safeRedirectTarget } from '@/features/auth/loaders';
import { USE_PAGE_MOCKS } from '@/lib/config';
import { DEMO_PASSWORD, DEMO_USER } from '@/mocks/data';
import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const formRef = useRef<LoginFormHandle>(null);

  useEffect(() => formRef.current?.focus(), []);

  return (
    <section className="page page--narrow" aria-labelledby="login-title">
      <h1 id="login-title">Sign in</h1>
      {USE_PAGE_MOCKS || import.meta.env.DEV ? (
        <p className="hint">
          Demo account: <code>{DEMO_USER.email}</code> / <code>{DEMO_PASSWORD}</code>
        </p>
      ) : null}
      <LoginForm
        ref={formRef}
        onSubmit={login}
        onSuccess={() => navigate(safeRedirectTarget(params.get('redirectTo')), { replace: true })}
      />
      <p className="hint">
        New here? <Link to={`/register?${params}`}>Create an account</Link>
      </p>
    </section>
  );
}
