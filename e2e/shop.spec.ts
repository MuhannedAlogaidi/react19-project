import { expect, test } from '@playwright/test';
import { DEMO, nav, signIn, watchConsole } from './helpers';

test('browses, pages through the catalogue and only renders what is on screen', async ({
  page,
}) => {
  const console = watchConsole(page);
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Good tools for your desk and day' }),
  ).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(4);

  await nav(page).getByRole('link', { name: 'Products' }).click();
  const status = page.getByText(/^248 products, showing \d+$/);
  await expect(status).toBeVisible();
  const shownBefore = Number((await status.textContent())?.match(/showing (\d+)/)?.[1]);
  // Far fewer cards are in the page than are loaded.
  const rendered = await page.getByRole('article').count();
  expect(rendered).toBeGreaterThan(0);
  expect(rendered).toBeLessThan(shownBefore);

  // Scrolling to the end loads the next page.
  await page.keyboard.press('End');
  await expect(status).not.toHaveText(`248 products, showing ${shownBefore}`);
  expect(await page.getByRole('article').count()).toBeLessThan(shownBefore + 24);
  console.expectClean();
});

test('searches and filters the catalogue', async ({ page }) => {
  await page.goto('/products');
  await page.getByLabel('Category').selectOption('Audio');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText(/^62 products in Audio/)).toBeVisible();
  await expect(page).toHaveURL(/category=Audio/);

  await page.getByRole('searchbox', { name: 'Search products' }).fill('turntable');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('10 products for "turntable" in Audio')).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search products' }).fill('zzz');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('No products match your search.')).toBeVisible();
});

test('adds to cart, signs in at checkout and places an order', async ({ page }) => {
  const console = watchConsole(page);
  await page.goto('/products/p_desk-lamp');
  await expect(page.getByRole('heading', { name: 'Arc desk lamp' })).toBeVisible();
  await page.getByLabel('Quantity').selectOption('2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(nav(page).getByRole('link', { name: 'Cart, 2 items' })).toBeVisible();

  // The cart survives a reload.
  await page.reload();
  await nav(page).getByRole('link', { name: 'Cart, 2 items' }).click();
  await expect(page.getByText('$98.00')).toHaveCount(2);
  await page.getByRole('link', { name: 'Checkout' }).click();

  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue(DEMO.name);

  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Enter the street address.')).toBeVisible();
  await expect(page.getByLabel('Street address')).toBeFocused();

  await page.getByLabel('Street address').fill('1 Main St');
  await page.getByLabel('City').fill('Springfield');
  await page.getByLabel('Postal code').fill('12345');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByText(/Your order is placed/)).toBeVisible();
  await expect(page).toHaveURL(/\/orders\/o_/);
  await expect(nav(page).getByRole('link', { name: 'Cart, 0 items' })).toBeVisible();

  await nav(page).getByRole('link', { name: 'Orders' }).click();
  await expect(page.getByRole('link', { name: /^Order o_/ })).toHaveCount(1);
  console.expectClean();
});
