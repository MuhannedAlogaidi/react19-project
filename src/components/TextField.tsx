import { type ComponentProps, type Ref, useId } from 'react';

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'id' | 'ref'> {
  label: string;
  name: string;
  error?: string | undefined;
  ref?: Ref<HTMLInputElement>;
}

/** Labelled input that wires its error message for screen readers. */
export function TextField({ label, error, ref, ...inputProps }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="field" data-invalid={error ? true : undefined}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input
        {...inputProps}
        ref={ref}
        id={id}
        className="field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error ? (
        <p className="field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
