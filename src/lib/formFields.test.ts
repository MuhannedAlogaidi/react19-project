import { RegisterSchema } from '@/features/account/formSchemas';
import { LoginSchema } from '@/features/auth/formSchemas';
import { ShippingFormSchema } from '@/features/orders/formSchemas';
import type { z } from 'zod';
import { emailField, passwordField, requiredText } from './formFields';

const firstMessage = (result: z.ZodSafeParseResult<unknown>, field: string) =>
  result.success ? undefined : result.error.issues.find((i) => i.path[0] === field)?.message;

describe('form field rules', () => {
  it('requiredText trims and rejects blank values', () => {
    expect(requiredText('Needed').safeParse('  ').success).toBe(false);
    expect(requiredText('Needed').parse('  x ')).toBe('x');
  });

  it('emailField asks for a value first, then a valid address', () => {
    const field = emailField('Enter your email.');
    expect(field.safeParse('').error?.issues[0]?.message).toBe('Enter your email.');
    expect(field.safeParse('nope').error?.issues[0]?.message).toBe('Enter a valid email address.');
    expect(field.parse(' a@b.co ')).toBe('a@b.co');
  });

  it('passwordField keeps spaces and checks length', () => {
    const field = passwordField('Enter a password.', 3);
    expect(field.safeParse('ab').error?.issues[0]?.message).toBe('Use at least 3 characters.');
    expect(field.parse(' ab ')).toBe(' ab ');
  });
});

describe('form schemas', () => {
  it('login needs an email and an 8 character password', () => {
    expect(firstMessage(LoginSchema.safeParse({ email: '', password: '' }), 'password')).toBe(
      'Enter your password.',
    );
    expect(LoginSchema.safeParse({ email: 'a@b.co', password: 'password1' }).success).toBe(true);
  });

  it('register checks that the two passwords match', () => {
    const base = { name: 'Sam', email: 'sam@b.co', password: 'longenough' };
    expect(
      firstMessage(RegisterSchema.safeParse({ ...base, confirm: 'other-one' }), 'confirm'),
    ).toBe('The two passwords do not match.');
    expect(RegisterSchema.safeParse({ ...base, confirm: 'longenough' }).success).toBe(true);
  });

  it('shipping checks the postal code format', () => {
    const base = { fullName: 'Sam', address: '1 Main St', city: 'Town' };
    expect(
      firstMessage(ShippingFormSchema.safeParse({ ...base, postalCode: '!' }), 'postalCode'),
    ).toBe('Enter a valid postal code.');
    expect(ShippingFormSchema.safeParse({ ...base, postalCode: '12345' }).success).toBe(true);
  });
});
