# React 19 Project, V1

V1 rebuilt from scratch on `main`. The previous code is kept unchanged on the `archive/jan-2026` branch.

## Stack (pinned exact versions)

| Part | Version |
| --- | --- |
| React, React DOM | 19.2.9 |
| React Router (data mode) | 7.18.8 |
| Vite | 6.4.6 |
| TypeScript (strict) | 5.8.3 |
| Vitest | 4.1.12 |
| MSW | 2.7.6 |
| Biome | 1.9.4 |
| Zod (API responses only) | 4.6.7 |
| Docker + Nginx | node:22-alpine, nginx:1.28-alpine |

State uses only `useState`, `useReducer` and `useContext`. Forms use React 19 `useActionState`, the custom rules in `src/lib/validation.ts` and `useImperativeHandle`. No Tailwind, Zustand, TanStack Query or form library.

## Pages (V1)

| Page | Address | Notes |
| --- | --- | --- |
| Home | `/` | Featured products |
| Products | `/products` | Search and category filter in the URL |
| Product | `/products/:id` | Quantity, stock badge, add to cart |
| Cart | `/cart` | Change quantity, remove, empty; saved in the browser |
| Checkout | `/checkout` | Signed in only; delivery form, pay on delivery |
| Orders | `/orders`, `/orders/:id` | Signed in only; confirmation after checkout |
| Account | `/account` | Signed in only; edit name |
| Sign in, Create account | `/login`, `/register` | Return to the page you came from |

Every page has its empty, loading, error and not found states.

## Structure

```
src/
  app/          routes, router, root layout, route error page
  components/   shared UI (TextField)
  features/
    auth/       API calls, Zod schemas, loaders, AuthContext (useReducer), LoginForm
    account/    RegisterForm, ProfileForm
    cart/       CartContext (useReducer), saved in localStorage
    orders/     orders API, loaders, CheckoutForm
    products/   products API, loaders, ProductCard
  lib/          http client, session storage, config, form validation
  mocks/        MSW handlers and demo data
  pages/        one file per page
  styles/       light styles (kept from the foundation preview)
tests/          test setup, MSW server, app render helper
docker/         nginx.conf
```

## Auth fixes from the old code

1. **Token without user after reload:** the token and the user are saved under one key and validated together. On load, a stored session is checked once with `GET /api/auth/me`, and every auth loader waits for that check. A token the server rejects is cleared.
2. **Logout failure kept the session:** logout always clears the local session, even when the server call fails.

## Quality gates (CI)

Biome lint and format, TypeScript, Vitest with an 80% coverage minimum, production build, then a Docker build with a smoke test.

## Mock API

The demo account is `demo@example.com` / `password123`. Other accounts can be created on the register page. In development MSW runs as a service worker. The hosted preview (`npm run build:preview`) answers from the same MSW handlers inside the page and uses hash routing.

## Branches

- `main`: V1 now, V2 after the v1.0 tag.
- `archive/jan-2026`: the old code, frozen.
- `release/v1`: created at the v1.0 tag, fixes only.
