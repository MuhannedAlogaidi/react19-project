/**
 * Small custom form validation (V1 uses no form library).
 * A rule returns an error message, or null when the value is fine.
 */
export type Rule = (value: string) => string | null;

export const required =
  (message = 'This field is required.'): Rule =>
  (value) =>
    value.trim() === '' ? message : null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const email =
  (message = 'Enter a valid email address.'): Rule =>
  (value) =>
    value.trim() === '' || EMAIL_PATTERN.test(value.trim()) ? null : message;

export const minLength =
  (length: number, message = `Use at least ${length} characters.`): Rule =>
  (value) =>
    value === '' || value.length >= length ? null : message;

export type Rules<F extends string> = Record<F, Rule[]>;
export type FieldErrors<F extends string> = Partial<Record<F, string>>;

/** Runs each field's rules in order and keeps the first failing message per field. */
export function validate<F extends string>(
  values: Record<F, string>,
  rules: Rules<F>,
): FieldErrors<F> {
  const errors: FieldErrors<F> = {};
  for (const field of Object.keys(rules) as F[]) {
    for (const rule of rules[field]) {
      const message = rule(values[field]);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}

export function hasErrors<F extends string>(errors: FieldErrors<F>): boolean {
  return Object.keys(errors).length > 0;
}
