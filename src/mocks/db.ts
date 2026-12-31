import { storage } from '@/lib/storage';
import { DEMO_PASSWORD, DEMO_USER, type MockProduct, PRODUCTS } from './data';

interface MockUser {
  id: string;
  email: string;
  name: string;
  password: string;
}

export interface MockOrder {
  id: string;
  userId: string;
  createdAt: string;
  status: 'placed';
  items: { productId: string; name: string; priceCents: number; quantity: number }[];
  shipping: { fullName: string; address: string; city: string; postalCode: string };
  totalCents: number;
}

/** Data behind the mock API, kept in this browser so a reload keeps orders. */
export const db = {
  users: new Map<string, MockUser>(),
  products: new Map<string, MockProduct>(),
  orders: [] as MockOrder[],
  revokedTokens: new Set<string>(),
  counter: 0,
};

const DB_KEY = 'app.mock-api';

function seed() {
  db.users = new Map([[DEMO_USER.id, { ...DEMO_USER, password: DEMO_PASSWORD }]]);
  db.products = new Map(PRODUCTS.map((p) => [p.id, { ...p }]));
  db.orders = [];
  db.revokedTokens = new Set();
  db.counter = 0;
}

/** Saves the mock data after a change. */
export function persist() {
  storage.set(
    DB_KEY,
    JSON.stringify({
      users: [...db.users.values()],
      stock: [...db.products.values()].map((p) => [p.id, p.stock]),
      orders: db.orders,
      revoked: [...db.revokedTokens],
      counter: db.counter,
    }),
  );
}

function load() {
  seed();
  try {
    const saved = JSON.parse(storage.get(DB_KEY) ?? 'null');
    if (!saved) return;
    for (const user of saved.users ?? []) db.users.set(user.id, user);
    for (const [id, stock] of saved.stock ?? []) {
      const product = db.products.get(id);
      if (product && Number.isInteger(stock)) product.stock = stock;
    }
    db.orders = Array.isArray(saved.orders) ? saved.orders : [];
    db.revokedTokens = new Set(saved.revoked ?? []);
    db.counter = Number(saved.counter) || 0;
  } catch {
    seed();
  }
}

export function resetMockApi() {
  storage.remove(DB_KEY);
  seed();
}

load();

export const nextId = (prefix: string) => {
  db.counter += 1;
  return `${prefix}_${Date.now().toString(36)}${db.counter}`;
};

export const publicUser = ({ id, email, name }: MockUser) => ({ id, email, name });

const TOKEN_PREFIX = 'mock-token-';

/** Mock tokens carry the user id, so a page reload keeps you signed in. */
export const issueToken = (userId: string) => `${TOKEN_PREFIX}${userId}.${nextId('t')}`;

export function userFromRequest(request: Request): MockUser | null {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith(`Bearer ${TOKEN_PREFIX}`)) return null;
  const token = header.slice('Bearer '.length);
  if (db.revokedTokens.has(token)) return null;
  const userId = token.slice(TOKEN_PREFIX.length).split('.')[0] ?? '';
  return db.users.get(userId) ?? null;
}

export function tokenFromRequest(request: Request): string | null {
  const header = request.headers.get('Authorization');
  return header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
}
