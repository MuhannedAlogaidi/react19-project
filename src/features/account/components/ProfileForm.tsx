import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { useFormAction } from '@/lib/useFormAction';
import { required } from '@/lib/validation';

const FIELDS = ['name'] as const;

interface ProfileFormProps {
  name: string;
  onSubmit: (input: { name: string }) => Promise<void>;
}

export function ProfileForm({ name, onSubmit }: ProfileFormProps) {
  const { state, formAction, isPending, formRef } = useFormAction({
    fields: FIELDS,
    initialValues: { name },
    rules: { name: [required('Enter your name.')] },
    submit: onSubmit,
  });
  return (
    <form ref={formRef} action={formAction} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={state.formError} />
      <TextField
        key={state.attempt}
        label="Name"
        name="name"
        autoComplete="name"
        defaultValue={state.values.name}
        error={state.errors.name}
      />
      <div className="form__row">
        <button type="submit" className="button button--primary" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save'}
        </button>
        {state.succeeded && !isPending ? (
          <output className="form__ok" aria-live="polite">
            Saved
          </output>
        ) : null}
      </div>
    </form>
  );
}
