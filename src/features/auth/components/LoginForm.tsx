import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { focusField, useZodForm } from '@/lib/useZodForm';
import { type Ref, useImperativeHandle, useRef } from 'react';
import { LoginSchema } from '../formSchemas';
import type { Credentials } from '../schemas';

/** What a parent can do with the form through its ref. */
export interface LoginFormHandle {
  focus: () => void;
  reset: () => void;
}

interface LoginFormProps {
  onSubmit: (credentials: Credentials) => Promise<void>;
  onSuccess: () => void;
  ref?: Ref<LoginFormHandle>;
}

export function LoginForm({ onSubmit, onSuccess, ref }: LoginFormProps) {
  const {
    form,
    onSubmit: submit,
    serverError,
    isPending,
  } = useZodForm({
    schema: LoginSchema,
    defaultValues: { email: '', password: '' },
    submit: onSubmit,
    // Keep the email, clear the password after a failed sign-in.
    clearOnError: ['password'],
    focusOnError: 'password',
    onSuccess,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const { register, formState, reset } = form;
  const { errors } = formState;

  useImperativeHandle(
    ref,
    () => ({
      focus: () => focusField(formRef.current, 'email'),
      reset: () => {
        reset();
        focusField(formRef.current, 'email');
      },
    }),
    [reset],
  );

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={serverError} />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <button type="submit" className="button button--primary" disabled={isPending}>
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
