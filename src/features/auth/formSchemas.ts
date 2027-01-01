import { emailField, passwordField } from '@/lib/formFields';
import { z } from 'zod';

export const LoginSchema = z.object({
  email: emailField('Enter your email.'),
  password: passwordField('Enter your password.'),
});

export type LoginValues = z.output<typeof LoginSchema>;
