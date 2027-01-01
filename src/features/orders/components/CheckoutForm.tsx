import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { focusField, useZodForm } from '@/lib/useZodForm';
import { type Ref, useImperativeHandle, useRef } from 'react';
import { ShippingFormSchema } from '../formSchemas';
import type { Shipping } from '../schemas';

export interface CheckoutFormHandle {
  focus: () => void;
}

interface CheckoutFormProps {
  defaultName: string;
  onSubmit: (shipping: Shipping) => Promise<void>;
  ref?: Ref<CheckoutFormHandle>;
}

export function CheckoutForm({ defaultName, onSubmit, ref }: CheckoutFormProps) {
  const {
    form,
    onSubmit: submit,
    serverError,
    isPending,
  } = useZodForm({
    schema: ShippingFormSchema,
    defaultValues: { fullName: defaultName, address: '', city: '', postalCode: '' },
    submit: onSubmit,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const { register, formState } = form;
  const { errors } = formState;

  useImperativeHandle(ref, () => ({ focus: () => focusField(formRef.current, 'fullName') }), []);

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="form" aria-busy={isPending}>
      <FormAlert message={serverError} />
      <TextField
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        label="Street address"
        autoComplete="street-address"
        error={errors.address?.message}
        {...register('address')}
      />
      <div className="form__grid">
        <TextField
          label="City"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
        <TextField
          label="Postal code"
          autoComplete="postal-code"
          error={errors.postalCode?.message}
          {...register('postalCode')}
        />
      </div>
      <p className="hint">Payment is collected on delivery. No card details are needed.</p>
      <button type="submit" className="button button--primary" disabled={isPending}>
        {isPending ? 'Placing order…' : 'Place order'}
      </button>
    </form>
  );
}
