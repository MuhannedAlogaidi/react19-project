import { type RefObject, useActionState, useEffect, useRef } from 'react';
import { readFields } from './forms';
import { ApiError } from './http';
import { type FieldErrors, type Rules, hasErrors, validate } from './validation';

export interface FormState<F extends string> {
  values: Record<F, string>;
  errors: FieldErrors<F>;
  formError: string | null;
  succeeded: boolean;
  /** Bumps on every failed submit, so inputs remount with the kept values and focus moves. */
  attempt: number;
}

interface Options<F extends string> {
  /** Keep this array at module level: it is an effect dependency. */
  fields: readonly F[];
  /** Fields read as typed (not trimmed), such as passwords. */
  raw?: readonly F[];
  /** Fields cleared after a failed submit, such as passwords. */
  clearOnError?: readonly F[];
  initialValues?: Partial<Record<F, string>>;
  rules: Rules<F>;
  /** Checks that need more than one field, such as two matching passwords. */
  check?: (values: Record<F, string>) => FieldErrors<F>;
  submit: (values: Record<F, string>) => Promise<void>;
  onSuccess?: (values: Record<F, string>) => void;
}

/**
 * React 19 useActionState plus the custom validation rules. Field errors and
 * server errors come back as state; after a failed submit, focus moves to the
 * first field that needs attention.
 */
export function useFormAction<F extends string>(options: Options<F>) {
  const formRef = useRef<HTMLFormElement>(null);
  const empty = Object.fromEntries(
    options.fields.map((f) => [f, options.initialValues?.[f] ?? '']),
  ) as Record<F, string>;
  const initial: FormState<F> = {
    values: empty,
    errors: {},
    formError: null,
    succeeded: false,
    attempt: 0,
  };

  const [state, formAction, isPending] = useActionState(
    async (previous: FormState<F>, formData: FormData): Promise<FormState<F>> => {
      const values = readFields(formData, options.fields, options.raw);
      const fieldErrors = validate(values, options.rules);
      const errors = hasErrors(fieldErrors) ? fieldErrors : (options.check?.(values) ?? {});
      if (hasErrors(errors)) {
        return { values, errors, formError: null, succeeded: false, attempt: previous.attempt + 1 };
      }
      try {
        await options.submit(values);
      } catch (error) {
        const kept = { ...values };
        for (const f of options.clearOnError ?? []) kept[f] = '';
        const formError =
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
        return {
          values: kept,
          errors: {},
          formError,
          succeeded: false,
          attempt: previous.attempt + 1,
        };
      }
      options.onSuccess?.(values);
      return {
        values,
        errors: {},
        formError: null,
        succeeded: true,
        attempt: previous.attempt + 1,
      };
    },
    initial,
  );

  useFocusFirstProblem(formRef, state, options.fields);
  return { state, formAction, isPending, formRef };
}

function useFocusFirstProblem<F extends string>(
  formRef: RefObject<HTMLFormElement | null>,
  state: FormState<F>,
  fields: readonly F[],
) {
  useEffect(() => {
    if (state.attempt === 0) return;
    const target = fields.find((f) => state.errors[f]) ?? (state.formError ? fields[0] : undefined);
    if (!target) return;
    const input = formRef.current?.elements.namedItem(target);
    if (input instanceof HTMLElement) input.focus();
  }, [state, fields, formRef]);
}
