import { http, HttpResponse } from 'msw';
import { DEMO_PASSWORD, DEMO_USER } from './data';

/**
 * Mock tokens look like `mock-token-<n>` and stay valid until logout, so a
 * page reload keeps you signed in, like a real API would.
 */
const TOKEN_PREFIX = 'mock-token-';
const revokedTokens = new Set<string>();
let tokenCount = 0;

function isValid(token: string | null): token is string {
  return Boolean(token?.startsWith(TOKEN_PREFIX)) && !revokedTokens.has(token as string);
}

function bearer(request: Request): string | null {
  const header = request.headers.get('Authorization');
  return header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
}

export function resetMockApi() {
  revokedTokens.clear();
  tokenCount = 0;
}

// `*/api/...` matches any origin: the dev server, tests and the preview build.
export const handlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    const body = (await request.json().catch(() => null)) as {
      email?: unknown;
      password?: unknown;
    } | null;
    if (body?.email === DEMO_USER.email && body.password === DEMO_PASSWORD) {
      tokenCount += 1;
      const token = `${TOKEN_PREFIX}${Date.now().toString(36)}-${tokenCount}`;
      return HttpResponse.json({ token, user: DEMO_USER });
    }
    return HttpResponse.json({ message: 'Email or password is incorrect.' }, { status: 401 });
  }),

  http.get('*/api/auth/me', ({ request }) => {
    const token = bearer(request);
    if (isValid(token)) return HttpResponse.json({ user: DEMO_USER });
    return HttpResponse.json(
      { message: 'Your session has ended. Please sign in again.' },
      { status: 401 },
    );
  }),

  http.post('*/api/auth/logout', ({ request }) => {
    const token = bearer(request);
    if (token) revokedTokens.add(token);
    return HttpResponse.json({ ok: true });
  }),
];
