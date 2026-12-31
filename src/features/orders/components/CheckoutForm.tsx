import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { useFormAction } from '@/lib/useFormAction';
import { type Rule, required } from '@/lib/validation';
import { type Ref, useImperativeHandle } from 'react';
import type { Shipping } from '../schemas';

const FIELDS = ['fullName', 'address', 'city', 'postalCode'] as const;

const postalCode: Rule = (value) =>
  value === '' || /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(value)
    ? null
    : 'Enter a valid postal code.';

export interface CheckoutFormHandle {
  focus: () => void;
}

interface CheckoutFormProps {
  defaultName: string;
  onSubmit: (shipping: Shipping) => Promise<void>;
  ref?: Ref<CheckoutFormHandle>;
}

export function CheckoutForm({ defaultName, onSubmit, ref }: CheckoutFormProps) {
  const { state, formAction, isPending, formRef } = useFormAction({
    fields: FIELDS,
    initialValues: { fullName: defaultName },
    rules: {
      fullName: [required('Enter the name for delivery.')],
      address: [required('Enter the street address.')],
      city: [required('Enter the city.')],
      postalCode: [required('Enter the postal code.'), postalCode],
    },
    submit: onSubmit,
  });

  useImperativeHandle(
    ref,
    () => ({
      focus: () => (formRef.current?.elements.namedItem('fullName') as HTMLElement | null)?.focus(),
    }),
    [formRef],
  );

  const { values, errors, attempt } = state;
  return (
    <form ref={formRef} action={formAction} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={state.formError} />
      <TextField
        key={`f${attempt}`}
        label="Full name"
        name="fullName"
        autoComplete="name"
        defaultValue={values.fullName}
        error={errors.fullName}
      />
      <TextField
        key={`a${attempt}`}
        label="Street address"
        name="address"
        autoComplete="street-address"
        defaultValue={values.address}
        error={errors.address}
      />
      <div className="form__grid">
        <TextField
          key={`c${attempt}`}
          label="City"
          name="city"
          autoComplete="address-level2"
          defaultValue={values.city}
          error={errors.city}
        />
        <TextField
          key={`p${attempt}`}
          label="Postal code"
          name="postalCode"
          autoComplete="postal-code"
          defaultValue={values.postalCode}
          error={errors.postalCode}
        />
      </div>
      <p className="hint">Payment is collected on delivery in V1. No card details are needed.</p>
      <button type="submit" className="button button--primary" disabled={isPending}>
        {isPending ? 'Placing order…' : 'Place order'}
      </button>
    </form>
  );
}
