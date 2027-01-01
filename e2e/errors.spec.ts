import { expect, test } from '@playwright/test';

test('shows not found pages inside the layout', async ({ page }) => {
  await page.goto('/products/nope');
  await expect(page.getByRole('heading', { name: '404 Product not found' })).toBeVisible();
  await expect(page.getByRole('banner')).toBeVisible();
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('asks for a reload when a page chunk cannot be loaded', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article')).toHaveCount(4);
  await page.route('**/assets/CartPage-*.js', (route) => route.abort());
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Cart/ }).click();
  await expect(page.getByRole('heading', { name: 'A new version is available' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
});
