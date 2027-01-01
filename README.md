# React 19 Project, V2

V2 ("scale") is built on `main`. V1 is frozen on `release/v1`. The code from before the rebuild is kept unchanged on `archive/jan-2026`.

## Stack (pinned exact versions)

| Part | Version |
| --- | --- |
| React, React DOM | 19.2.9 |
| React Router (data mode) | 8.5.5 |
| Vite | 8.4.6 |
| TypeScript (strict) | 7.1.2 |
| Vitest | 5.1.2 |
| TanStack Query | 5.109.0 |
| TanStack Virtual | 3.15.7 |
| Zustand | 5.1.1 |
| React Hook Form + @hookform/resolvers | 7.95.0 + 7.1.2 |
| Zod | 4.6.7 |
| Playwright | 1.66.1 |
| web-vitals | 6.2.3 |
| MSW | 2.7.6 |
| Biome | 1.9.4 |
| Node | 22.22 or newer |
| Docker + Nginx | node:22-alpine, nginx:1.28-alpine |

No Tailwind: the styles are plain CSS in `src/styles/base.css`.

## What V2 adds

| Step | What changed |
| --- | --- |
| 1 | TanStack Query holds all server data. Loaders fill the cache, pages read it, placing an order refreshes stock and orders. |
| 2 | Zustand holds the cart (saved in the same V1 format) and the toast messages. |
| 3 | Every form uses React Hook Form with a Zod schema. |
| 4 | Every page is a lazy chunk. Links prefetch the page code and its data on hover, focus or touch. |
| 5 | The catalogue is paged (248 demo items). Products loads more as you scroll and renders only the rows on screen. |
| 6 | Each route has its own error screen with Try again. Lists show skeletons while loading. Toasts for sign out, ended sessions and failed refreshes. |
| 7 | Playwright E2E in CI on a desktop and a phone screen. Unit coverage minimum raised to 95% lines, 88% branches. |
| 8 | Bundle size budget (`bundle-budget.json`) and Web Vitals checks in CI. |
| 9 | Upgraded to React Router 8, Vite 8, TypeScript 7 and Vitest 5. |

## Pages

| Page | Address | Notes |
| --- | --- | --- |
| Home | `/` | Featured products |
| Products | `/products` | Search and category in the URL, infinite scroll, virtual list |
| Product | `/products/:id` | Quantity, stock badge, add to cart |
| Cart | `/cart` | Change quantity, remove, empty; saved in the browser, shared across tabs |
| Checkout | `/checkout` | Signed in only; delivery form, pay on delivery |
| Orders | `/orders`, `/orders/:id` | Signed in only; confirmation after checkout |
| Account | `/account` | Signed in only; edit name |
| Sign in, Create account | `/login`, `/register` | Return to the page you came from |

## Structure

```
src/
  app/          routes, router, providers, lazy pages, prefetch, route error screen
  components/   shared UI (TextField, PrefetchLink, skeletons, toasts)
  features/
    auth/       API, schemas, loaders, AuthContext, LoginForm
    account/    RegisterForm, ProfileForm
    cart/       cart reducer and Zustand store
    orders/     API, queries, loaders, CheckoutForm
    products/   API, queries, loaders, ProductCard, VirtualProductGrid
    ui/         toast store
  lib/          http client, query client, session, form fields, Web Vitals
  mocks/        MSW handlers and demo data
  pages/        one file per page
  styles/       plain CSS
tests/          unit test setup, MSW server, app render helper
e2e/            Playwright tests, including the Web Vitals checks
scripts/        check-bundle.mjs
docker/         nginx.conf
```

## Quality gates (CI)

1. Biome lint and format, TypeScript, Vitest with coverage (95% lines, statements and functions, 88% branches), production build.
2. Bundle budget in gzip kB: entry JS 140, largest lazy chunk 25, all JS 230, all CSS 10. The sizes show in the CI job summary.
3. Playwright E2E on desktop and phone, plus Web Vitals on Home, Products and a product page (LCP 2.5 s, INP 200 ms, CLS 0.1, FCP 1.8 s, TTFB 800 ms).
4. Docker build with a smoke test.

## Web Vitals from real visits

Set `VITE_VITALS_URL` at build time to receive LCP, INP, CLS, FCP and TTFB from real visits as JSON (sent with `navigator.sendBeacon`). Left empty, nothing is sent.

## Mock API

The demo account is `demo@example.com` / `password123`. In development MSW runs as a service worker. The hosted preview (`npm run build:preview`) and the E2E build (`npm run build:e2e`) answer from the same MSW handlers inside the page. Production builds contain no mock code.

## Branches

- `main`: V2.
- `release/v1`: V1, frozen at the v1.0 point.
- `archive/jan-2026`: the old code, frozen.
