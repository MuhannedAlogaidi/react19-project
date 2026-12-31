import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { useFormAction } from '@/lib/useFormAction';
import { email, minLength, required } from '@/lib/validation';

const FIELDS = ['name', 'email', 'password', 'confirm'] as const;
const RAW = ['password', 'confirm'] as const;

interface RegisterFormProps {
  onSubmit: (input: { name: string; email: string; password: string }) => Promise<void>;
  onSuccess: () => void;
}

export function RegisterForm({ onSubmit, onSuccess }: RegisterFormProps) {
  const { state, formAction, isPending, formRef } = useFormAction({
    fields: FIELDS,
    raw: RAW,
    clearOnError: RAW,
    rules: {
      name: [required('Enter your name.')],
      email: [required('Enter your email.'), email()],
      password: [required('Choose a password.'), minLength(8)],
      confirm: [required('Repeat your password.')],
    },
    check: (v) => (v.password === v.confirm ? {} : { confirm: 'The two passwords do not match.' }),
    submit: ({ name, email, password }) => onSubmit({ name, email, password }),
    onSuccess,
  });
  const { values, errors, attempt } = state;

  return (
    <form ref={formRef} action={formAction} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={state.formError} />
      <TextField
        key={`n${attempt}`}
        label="Name"
        name="name"
        autoComplete="name"
        defaultValue={values.name}
        error={errors.name}
      />
      <TextField
        key={`e${attempt}`}
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={values.email}
        error={errors.email}
      />
      <TextField
        key={`p${attempt}`}
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        defaultValue={values.password}
        error={errors.password}
      />
      <TextField
        key={`c${attempt}`}
        label="Repeat password"
        name="confirm"
        type="password"
        autoComplete="new-password"
        defaultValue={values.confirm}
        error={errors.confirm}
      />
      <button type="submit" className="button button--primary" disabled={isPending}>
        {isPending ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
