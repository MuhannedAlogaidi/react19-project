import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { useZodForm } from '@/lib/useZodForm';
import { RegisterSchema } from '../formSchemas';

interface RegisterFormProps {
  onSubmit: (input: { name: string; email: string; password: string }) => Promise<void>;
  onSuccess: () => void;
}

export function RegisterForm({ onSubmit, onSuccess }: RegisterFormProps) {
  const {
    form,
    onSubmit: submit,
    serverError,
    isPending,
  } = useZodForm({
    schema: RegisterSchema,
    defaultValues: { name: '', email: '', password: '', confirm: '' },
    submit: ({ name, email, password }) => onSubmit({ name, email, password }),
    clearOnError: ['password', 'confirm'],
    onSuccess,
  });
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <form onSubmit={submit} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={serverError} />
      <TextField
        label="Name"
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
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
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Repeat password"
        type="password"
        autoComplete="new-password"
        error={errors.confirm?.message}
        {...register('confirm')}
      />
      <button type="submit" className="button button--primary" disabled={isPending}>
        {isPending ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
