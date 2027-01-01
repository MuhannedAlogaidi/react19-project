import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { useZodForm } from '@/lib/useZodForm';
import { ProfileSchema } from '../formSchemas';

interface ProfileFormProps {
  name: string;
  onSubmit: (input: { name: string }) => Promise<void>;
}

export function ProfileForm({ name, onSubmit }: ProfileFormProps) {
  const {
    form,
    onSubmit: submit,
    serverError,
    succeeded,
    isPending,
  } = useZodForm({
    schema: ProfileSchema,
    defaultValues: { name },
    submit: onSubmit,
  });
  const { register, formState } = form;

  return (
    <form onSubmit={submit} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={serverError} />
      <TextField
        label="Name"
        autoComplete="name"
        error={formState.errors.name?.message}
        {...register('name')}
      />
      <div className="form__row">
        <button type="submit" className="button button--primary" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save'}
        </button>
        {succeeded && !isPending ? (
          <output className="form__ok" aria-live="polite">
            Saved
          </output>
        ) : null}
      </div>
    </form>
  );
}
