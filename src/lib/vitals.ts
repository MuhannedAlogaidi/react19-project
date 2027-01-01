import type { Metric } from 'web-vitals';
import { IS_E2E } from './config';

export interface VitalSample {
  name: Metric['name'];
  value: number;
  rating: Metric['rating'];
}

declare global {
  interface Window {
    /** Web Vitals collected in the E2E build, read by the Playwright checks. */
    __vitals?: VitalSample[];
  }
}

/** Where real visits send their Web Vitals. Empty means nowhere. */
const VITALS_URL = import.meta.env.VITE_VITALS_URL?.trim() ?? '';

export function send(metric: Metric, url = VITALS_URL, collect = IS_E2E) {
  const sample: VitalSample = { name: metric.name, value: metric.value, rating: metric.rating };
  if (collect) {
    window.__vitals ??= [];
    window.__vitals.push(sample);
  }
  if (url) {
    const body = JSON.stringify({ ...sample, id: metric.id, page: location.pathname });
    if (!navigator.sendBeacon?.(url, body)) {
      void fetch(url, { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  }
}

/**
 * Measures the Core Web Vitals (LCP, INP, CLS) plus FCP and TTFB. Loaded
 * after the app starts, so it never slows the first paint.
 */
export async function startWebVitals() {
  if (!IS_E2E && !VITALS_URL) return;
  const { onCLS, onFCP, onINP, onLCP, onTTFB } = await import('web-vitals');
  // The E2E checks read values as they change, without waiting for the tab to hide.
  const options = { reportAllChanges: IS_E2E };
  const report = (metric: Metric) => send(metric);
  onLCP(report, options);
  onINP(report, options);
  onCLS(report, options);
  onFCP(report, options);
  onTTFB(report, options);
}
