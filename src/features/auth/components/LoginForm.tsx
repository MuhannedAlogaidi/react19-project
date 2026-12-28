import { TextField } from '@/components/TextField';
import { ApiError } from '@/lib/http';
import {
  type FieldErrors,
  email,
  hasErrors,
  minLength,
  required,
  validate,
} from '@/lib/validation';
import { type Ref, useActionState, useEffect, useImperativeHandle, useRef } from 'react';
import type { Credentials } from '../schemas';

type Field = keyof Credentials;

export interface LoginFormState {
  values: Credentials;
  errors: FieldErrors<Field>;
  formError: string | null;
  /** Bumps on every failed submit so focus moves again even with the same errors. */
  attempt: number;
}

/** What a parent can do with the form through its ref. */
export interface LoginFormHandle {
  focus: () => void;
  reset: () => void;
}

const rules = {
  email: [required('Enter your email.'), email()],
  password: [required('Enter your password.'), minLength(8)],
};

const initialState: LoginFormState = {
  values: { email: '', password: '' },
  errors: {},
  formError: null,
  attempt: 0,
};

interface LoginFormProps {
  onSubmit: (credentials: Credentials) => Promise<void>;
  onSuccess: () => void;
  ref?: Ref<LoginFormHandle>;
}

export function LoginForm({ onSubmit, onSuccess, ref }: LoginFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (previous: LoginFormState, formData: FormData): Promise<LoginFormState> => {
      const values: Credentials = {
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
      };
      const errors = validate(values, rules);
      if (hasErrors(errors)) {
        return { values, errors, formError: null, attempt: previous.attempt + 1 };
      }
      try {
        await onSubmit(values);
      } catch (error) {
        const formError =
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
        // Keep the email, clear the password after a failed sign-in.
        return {
          values: { email: values.email, password: '' },
          errors: {},
          formError,
          attempt: previous.attempt + 1,
        };
      }
      onSuccess();
      return initialState;
    },
    initialState,
  );

  useImperativeHandle(
    ref,
    () => ({
      focus: () => emailRef.current?.focus(),
      reset: () => {
        formRef.current?.reset();
        emailRef.current?.focus();
      },
    }),
    [],
  );

  // After a failed submit, move focus to the first field that needs attention.
  useEffect(() => {
    if (state.attempt === 0) return;
    if (state.errors.email) emailRef.current?.focus();
    else if (state.errors.password || state.formError) passwordRef.current?.focus();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} noValidate className="form" aria-busy={isPending}>
      {state.formError ? (
        <div className="form__error" role="alert">
          {state.formError}
        </div>
      ) : null}
      <TextField
        ref={emailRef}
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values.email}
        key={`email-${state.attempt}`}
        error={state.errors.email}
      />
      <TextField
        ref={passwordRef}
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        defaultValue={state.values.password}
        key={`password-${state.attempt}`}
        error={state.errors.password}
      />
      <button type="submit" className="button button--primary" disabled={isPending}>
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
