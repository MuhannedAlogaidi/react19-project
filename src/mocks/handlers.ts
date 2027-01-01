import { http, HttpResponse } from 'msw';
import {
  type MockOrder,
  db,
  issueToken,
  nextId,
  persist,
  publicUser,
  tokenFromRequest,
  userFromRequest,
} from './db';

export { resetMockApi } from './db';

const fail = (status: number, message: string) => HttpResponse.json({ message }, { status });
const unauthorized = () => fail(401, 'Your session has ended. Please sign in again.');

async function jsonBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

/** A whole number from the query string, kept between min and max. */
function clampInt(raw: string | null, fallback: number, min: number, max: number) {
  const value = Number(raw);
  if (raw === null || !Number.isInteger(value)) return fallback;
  return Math.min(Math.max(value, min), max);
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

// `*/api/...` matches any origin: the dev server, tests and the preview build.
export const handlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    const body = await jsonBody(request);
    const user = [...db.users.values()].find((u) => u.email === text(body.email).toLowerCase());
    if (!user || user.password !== body.password)
      return fail(401, 'Email or password is incorrect.');
    return HttpResponse.json({ token: issueToken(user.id), user: publicUser(user) });
  }),

  http.post('*/api/auth/register', async ({ request }) => {
    const body = await jsonBody(request);
    const email = text(body.email).toLowerCase();
    const name = text(body.name);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!name || !email || password.length < 8)
      return fail(400, 'Please check the form and try again.');
    if ([...db.users.values()].some((u) => u.email === email)) {
      return fail(409, 'An account with this email already exists.');
    }
    const user = { id: nextId('u'), email, name, password };
    db.users.set(user.id, user);
    persist();
    return HttpResponse.json(
      { token: issueToken(user.id), user: publicUser(user) },
      { status: 201 },
    );
  }),

  http.get('*/api/auth/me', ({ request }) => {
    const user = userFromRequest(request);
    return user ? HttpResponse.json({ user: publicUser(user) }) : unauthorized();
  }),

  http.patch('*/api/auth/me', async ({ request }) => {
    const user = userFromRequest(request);
    if (!user) return unauthorized();
    const name = text((await jsonBody(request)).name);
    if (!name) return fail(400, 'Enter your name.');
    user.name = name;
    persist();
    return HttpResponse.json({ user: publicUser(user) });
  }),

  http.post('*/api/auth/logout', ({ request }) => {
    const token = tokenFromRequest(request);
    if (token) db.revokedTokens.add(token);
    persist();
    return HttpResponse.json({ ok: true });
  }),

  http.get('*/api/products', ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const category = url.searchParams.get('category') ?? '';
    const all = [...db.products.values()];
    const products = all.filter(
      (p) =>
        (!category || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
    const categories = [...new Set(all.map((p) => p.category))];
    const limit = clampInt(url.searchParams.get('limit'), 24, 1, 100);
    const page = clampInt(url.searchParams.get('page'), 1, 1, Number.MAX_SAFE_INTEGER);
    const start = (page - 1) * limit;
    const nextPage = start + limit < products.length ? page + 1 : null;
    return HttpResponse.json({
      products: products.slice(start, start + limit),
      categories,
      total: products.length,
      page,
      nextPage,
    });
  }),

  http.get('*/api/products/:id', ({ params }) => {
    const product = db.products.get(String(params.id));
    return product ? HttpResponse.json({ product }) : fail(404, 'This product does not exist.');
  }),

  http.get('*/api/orders', ({ request }) => {
    const user = userFromRequest(request);
    if (!user) return unauthorized();
    const orders = db.orders.filter((o) => o.userId === user.id).toReversed();
    return HttpResponse.json({ orders: orders.map(({ userId: _, ...o }) => o) });
  }),

  http.get('*/api/orders/:id', ({ request, params }) => {
    const user = userFromRequest(request);
    if (!user) return unauthorized();
    const order = db.orders.find((o) => o.id === params.id && o.userId === user.id);
    if (!order) return fail(404, 'This order does not exist.');
    const { userId: _, ...rest } = order;
    return HttpResponse.json({ order: rest });
  }),

  http.post('*/api/orders', async ({ request }) => {
    const user = userFromRequest(request);
    if (!user) return unauthorized();
    const body = await jsonBody(request);
    const lines = Array.isArray(body.items)
      ? (body.items as { productId?: unknown; quantity?: unknown }[])
      : [];
    const shipping = (body.shipping ?? {}) as Record<string, unknown>;
    const ship = {
      fullName: text(shipping.fullName),
      address: text(shipping.address),
      city: text(shipping.city),
      postalCode: text(shipping.postalCode),
    };
    if (lines.length === 0) return fail(400, 'Your cart is empty.');
    if (Object.values(ship).some((v) => !v))
      return fail(400, 'Please fill in the delivery details.');

    const items: MockOrder['items'] = [];
    for (const line of lines) {
      const product = db.products.get(String(line.productId));
      const quantity = Number(line.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        return fail(400, 'Some items in your cart are no longer available.');
      }
      if (quantity > product.stock) {
        return fail(409, `Only ${product.stock} left of ${product.name}. Please update your cart.`);
      }
      items.push({
        productId: product.id,
        name: product.name,
        priceCents: product.priceCents,
        quantity,
      });
    }
    for (const item of items) {
      const product = db.products.get(item.productId);
      if (product) product.stock -= item.quantity;
    }
    const order: MockOrder = {
      id: nextId('o'),
      userId: user.id,
      createdAt: new Date().toISOString(),
      status: 'placed',
      items,
      shipping: ship,
      totalCents: items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
    };
    db.orders.push(order);
    persist();
    const { userId: _, ...rest } = order;
    return HttpResponse.json({ order: rest }, { status: 201 });
  }),
];
