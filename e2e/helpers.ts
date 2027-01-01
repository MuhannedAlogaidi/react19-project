import { type Page, expect } from '@playwright/test';

export const DEMO = { email: 'demo@example.com', password: 'password123', name: 'Demo User' };

/** Main navigation. On a phone it is the same bar, just narrower. */
export const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

export async function signIn(page: Page) {
  await page.getByLabel('Email').fill(DEMO.email);
  await page.getByLabel('Password').fill(DEMO.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** The page shows no errors in the console while the test runs. */
export function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return {
    expectClean: () => expect(errors).toEqual([]),
  };
}
