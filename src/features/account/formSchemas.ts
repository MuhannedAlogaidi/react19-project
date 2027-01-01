import { emailField, passwordField, requiredText } from '@/lib/formFields';
import { z } from 'zod';

export const RegisterSchema = z
  .object({
    name: requiredText('Enter your name.'),
    email: emailField('Enter your email.'),
    password: passwordField('Choose a password.'),
    confirm: z.string().min(1, 'Repeat your password.'),
  })
  .refine((v) => v.password === v.confirm, {
    path: ['confirm'],
    message: 'The two passwords do not match.',
  });

export const ProfileSchema = z.object({ name: requiredText('Enter your name.') });

export type RegisterValues = z.output<typeof RegisterSchema>;
