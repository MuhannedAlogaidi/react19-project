import { email, hasErrors, minLength, required, validate } from './validation';

describe('validation rules', () => {
  it('required rejects blank values', () => {
    expect(required()('  ')).toBe('This field is required.');
    expect(required('Custom')('')).toBe('Custom');
    expect(required()('x')).toBeNull();
  });

  it('email accepts valid addresses and skips empty values', () => {
    expect(email()('a@b.co')).toBeNull();
    expect(email()('')).toBeNull();
    expect(email()('not-an-email')).toBe('Enter a valid email address.');
  });

  it('minLength checks length and skips empty values', () => {
    expect(minLength(3)('ab')).toBe('Use at least 3 characters.');
    expect(minLength(3)('abc')).toBeNull();
    expect(minLength(3)('')).toBeNull();
  });

  it('validate keeps the first failing message per field', () => {
    const errors = validate(
      { email: '', password: 'short' },
      { email: [required('Need email'), email()], password: [required(), minLength(8)] },
    );
    expect(errors).toEqual({ email: 'Need email', password: 'Use at least 8 characters.' });
    expect(hasErrors(errors)).toBe(true);
    expect(hasErrors({})).toBe(false);
  });
});
