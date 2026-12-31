/** Reads named text fields from a submitted form, trimmed (passwords are kept as typed). */
export function readFields<F extends string>(
  formData: FormData,
  names: readonly F[],
  raw: readonly F[] = [],
) {
  const values = {} as Record<F, string>;
  for (const name of names) {
    const value = String(formData.get(name) ?? '');
    values[name] = raw.includes(name) ? value : value.trim();
  }
  return values;
}
