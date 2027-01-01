import type { Metric } from 'web-vitals';
import { send, startWebVitals } from './vitals';

const metric = { name: 'LCP', value: 1200, rating: 'good', id: 'v1' } as Metric;

describe('web vitals', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, '__vitals');
  });

  it('does nothing outside the E2E build when no address is set', async () => {
    await startWebVitals();
    send(metric);
    expect(window.__vitals).toBeUndefined();
  });

  it('collects samples for the E2E checks', () => {
    send(metric, '', true);
    expect(window.__vitals).toEqual([{ name: 'LCP', value: 1200, rating: 'good' }]);
  });

  it('sends to the address with a beacon, or with fetch when there is no beacon', () => {
    const beacon = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
    send(metric, 'https://vitals.example/collect', false);
    expect(beacon).toHaveBeenCalledWith('https://vitals.example/collect', expect.any(String));

    beacon.mockReturnValue(false);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null));
    send(metric, 'https://vitals.example/collect', false);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://vitals.example/collect',
      expect.objectContaining({ method: 'POST', keepalive: true }),
    );
  });
});
