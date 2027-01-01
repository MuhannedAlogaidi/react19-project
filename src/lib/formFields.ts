import { z } from 'zod';

/**
 * Shared Zod field rules for forms. Each field shows its first failing
 * message, so "required" comes before the format check.
 */
export const requiredText = (message: string) => z.string().trim().min(1, message);

export const emailField = (requiredMessage: string) =>
  z.string().trim().min(1, requiredMessage).email('Enter a valid email address.');

/** Passwords are kept exactly as typed (no trimming). */
export const passwordField = (requiredMessage: string, min = 8) =>
  z.string().min(1, requiredMessage).min(min, `Use at least ${min} characters.`);
