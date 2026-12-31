import { DEMO_PASSWORD, DEMO_USER } from './data';
import { mockFetch } from './mockFetch';

describe('mockFetch (preview build transport)', () => {
  it('answers from the MSW handlers without a service worker', async () => {
    const response = await mockFetch(
      new Request('https://mock.api/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: DEMO_USER.email, password: DEMO_PASSWORD }),
      }),
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.user).toEqual(DEMO_USER);

    const me = await mockFetch(
      new Request('https://mock.api/api/auth/me', {
        headers: { Authorization: `Bearer ${body.token}` },
      }),
    );
    expect(me.status).toBe(200);
  });

  it('returns 404 for unknown endpoints', async () => {
    const response = await mockFetch(new Request('https://mock.api/api/unknown'));
    expect(response.status).toBe(404);
  });

  it('revokes the token on logout', async () => {
    const headers = { Authorization: 'Bearer mock-token-abc' };
    await mockFetch(new Request('https://mock.api/api/auth/logout', { method: 'POST', headers }));
    const me = await mockFetch(new Request('https://mock.api/api/auth/me', { headers }));
    expect(me.status).toBe(401);
  });
});

describe('mock API data', () => {
  it('keeps orders and new users across a reload', async () => {
    const { db, persist } = await import('./db');
    db.orders.push({
      id: 'o_saved',
      userId: 'u_1',
      createdAt: new Date().toISOString(),
      status: 'placed',
      items: [],
      shipping: { fullName: 'A', address: 'B', city: 'C', postalCode: '123' },
      totalCents: 0,
    });
    persist();
    vi.resetModules();
    const fresh = await import('./db');
    expect(fresh.db.orders.map((o) => o.id)).toContain('o_saved');
  });
});
