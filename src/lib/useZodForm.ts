import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import {
  type DefaultValues,
  type FieldValues,
  type Path,
  type PathValue,
  useForm,
} from 'react-hook-form';
import type { z } from 'zod';
import { ApiError } from './http';

interface Options<S extends z.ZodType<FieldValues, FieldValues>> {
  schema: S;
  defaultValues: DefaultValues<z.input<S>>;
  submit: (values: z.output<S>) => Promise<void>;
  /** Fields emptied after a failed submit, such as passwords. */
  clearOnError?: Path<z.input<S>>[];
  /** Field focused after a server error. Defaults to the first field. */
  focusOnError?: Path<z.input<S>>;
  onSuccess?: (values: z.output<S>) => void;
}

/** Moves focus to a named field of a form right away. */
export function focusField(form: HTMLFormElement | null, name: string) {
  const field = form?.elements.namedItem(name);
  if (field instanceof HTMLElement) field.focus();
}

/** The message shown for a failed submit. */
export function serverMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}

/**
 * React Hook Form with a Zod schema. Field errors come from the schema and
 * focus the first invalid field; a server error shows above the form and
 * moves focus back into it.
 */
export function useZodForm<S extends z.ZodType<FieldValues, FieldValues>>(options: Options<S>) {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(options.schema),
    defaultValues: options.defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [succeeded, setSucceeded] = useState(false);

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setSucceeded(false);
    try {
      await options.submit(values);
    } catch (error) {
      setServerError(serverMessage(error));
      for (const field of options.clearOnError ?? [])
        form.resetField(field, {
          defaultValue: '' as PathValue<z.input<S>, typeof field>,
        });
      const first = Object.keys(options.defaultValues)[0] as Path<z.input<S>>;
      form.setFocus(options.focusOnError ?? first);
      return;
    }
    setSucceeded(true);
    options.onSuccess?.(values);
  });

  return { form, onSubmit, serverError, succeeded, isPending: form.formState.isSubmitting };
}
