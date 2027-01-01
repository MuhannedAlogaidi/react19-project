import { expect, test } from '@playwright/test';
import { DEMO, signIn } from './helpers';

test('sends a visitor from a protected page to sign in, then back', async ({ page }) => {
  await page.goto('/orders');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Email').fill(DEMO.email);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Email or password is incorrect.')).toBeVisible();
  await expect(page.getByLabel('Password')).toHaveValue('');

  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Your orders' })).toBeVisible();
  await expect(page).toHaveURL(/\/orders$/);
});

test('registers, renames the profile, stays signed in after a reload and signs out', async ({
  page,
}) => {
  await page.goto('/register');
  await page.getByLabel('Name').fill('Sam Lee');
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByLabel('Password', { exact: true }).fill('longenough');
  await page.getByLabel('Repeat password').fill('different1');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('The two passwords do not match.')).toBeVisible();

  await page.getByLabel('Repeat password').fill('longenough');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Your account' })).toBeVisible();

  await page.getByLabel('Name').fill('Sam Renamed');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved')).toBeVisible();

  await page.reload();
  const header = page.getByRole('banner');
  await expect(header.getByText('Sam Renamed')).toBeVisible();
  await header.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('You are signed out.')).toBeVisible();
});
