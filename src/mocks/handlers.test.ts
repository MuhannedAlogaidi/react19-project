import { DEMO_TOKEN, signedInAsDemo } from '../../tests/helpers';

/** Calls the mock API the way the app does, and returns status and body. */
async function call(path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}) {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (init.auth !== false) headers.set('Authorization', `Bearer ${DEMO_TOKEN}`);
  const response = await fetch(`http://localhost${path}`, {
    method: init.method ?? 'GET',
    headers,
    ...(init.body !== undefined && { body: JSON.stringify(init.body) }),
  });
  return { status: response.status, body: await response.json() };
}

const ship = { fullName: 'Sam', address: '1 Main St', city: 'Town', postalCode: '12345' };

describe('mock API', () => {
  beforeEach(() => signedInAsDemo());

  it('refuses bad registrations', async () => {
    expect((await call('/api/auth/register', { method: 'POST', body: {} })).status).toBe(400);
    expect((await call('/api/auth/register', { method: 'POST', body: 'text' })).status).toBe(400);
  });

  it('refuses an empty profile name and calls without a session', async () => {
    expect((await call('/api/auth/me', { method: 'PATCH', body: { name: ' ' } })).status).toBe(400);
    expect(
      (await call('/api/auth/me', { method: 'PATCH', body: { name: 'x' }, auth: false })).status,
    ).toBe(401);
    expect((await call('/api/orders', { auth: false })).status).toBe(401);
    expect((await call('/api/orders/o_1', { auth: false })).status).toBe(401);
    expect((await call('/api/orders', { method: 'POST', body: {}, auth: false })).status).toBe(401);
  });

  it('checks orders before placing them', async () => {
    const post = (body: unknown) => call('/api/orders', { method: 'POST', body });
    expect((await post({ items: [], shipping: ship })).body.message).toBe('Your cart is empty.');
    expect((await post({ items: [{ productId: 'p_mug', quantity: 1 }] })).status).toBe(400);
    expect(
      (await post({ items: [{ productId: 'nope', quantity: 1 }], shipping: ship })).body.message,
    ).toBe('Some items in your cart are no longer available.');
    expect(
      (await post({ items: [{ productId: 'p_mug', quantity: 0 }], shipping: ship })).status,
    ).toBe(400);
    const ok = await post({ items: [{ productId: 'p_mug', quantity: 2 }], shipping: ship });
    expect(ok.status).toBe(201);
    expect(ok.body.order.totalCents).toBe(3600);
    expect((await call(`/api/orders/${ok.body.order.id}`)).status).toBe(200);
  });

  it('ignores paging values that are not whole numbers', async () => {
    const { body } = await call('/api/products?page=abc&limit=2.5');
    expect(body.page).toBe(1);
    expect(body.products).toHaveLength(24);
  });

  it('logs out without a token', async () => {
    expect((await call('/api/auth/logout', { method: 'POST', auth: false })).body).toEqual({
      ok: true,
    });
  });
});
