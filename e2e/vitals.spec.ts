import { type Page, expect, test } from '@playwright/test';

/** Google's "good" limits for each metric (ms, CLS has no unit). */
const BUDGET = { LCP: 2500, INP: 200, CLS: 0.1, FCP: 1800, TTFB: 800 } as const;
type Name = keyof typeof BUDGET;

async function readVitals(page: Page) {
  // The E2E build reports every change; take the latest value per metric.
  const samples = await page.evaluate(
    () => (window as unknown as { __vitals?: { name: string; value: number }[] }).__vitals ?? [],
  );
  const latest: Partial<Record<Name, number>> = {};
  for (const s of samples) latest[s.name as Name] = s.value;
  return latest;
}

for (const path of ['/', '/products', '/products/p_desk-lamp']) {
  test(`Web Vitals stay within the good range on ${path}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Measured once, on the desktop screen.');
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // A real interaction, so INP has something to measure, then a scroll for CLS.
    await page.getByRole('link', { name: 'React 19 App' }).hover();
    await page.mouse.click(5, 300);
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(500);

    const vitals = await readVitals(page);
    test.info().annotations.push({ type: 'vitals', description: JSON.stringify(vitals) });
    expect(vitals.LCP, 'LCP was measured').toBeDefined();
    expect(vitals.FCP, 'FCP was measured').toBeDefined();
    for (const name of Object.keys(BUDGET) as Name[]) {
      const value = vitals[name];
      // INP only appears after a slow enough interaction; no value means under 40 ms.
      if (value === undefined) continue;
      expect(value, `${name} ${value} is over the budget of ${BUDGET[name]}`).toBeLessThanOrEqual(
        BUDGET[name],
      );
    }
  });
}
