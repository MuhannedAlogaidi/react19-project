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
