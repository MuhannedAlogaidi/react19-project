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

## Structure

```
src/
  app/          routes, router, root layout, route error page
  components/   shared UI (TextField)
  features/
    auth/       API calls, Zod schemas, loaders, AuthContext (useReducer), LoginForm
  lib/          http client, session storage, config, form validation
  mocks/        MSW handlers and demo data
  pages/        Home, Login, Dashboard, Not found
  styles/       placeholder light styles (replaced by the project's HTML styles)
tests/          test setup, MSW server, app render helper
docker/         nginx.conf
```

## Auth fixes from the old code

1. **Token without user after reload:** the token and the user are saved under one key and validated together. On load, a stored session is checked once with `GET /api/auth/me`, and every auth loader waits for that check. A token the server rejects is cleared.
2. **Logout failure kept the session:** logout always clears the local session, even when the server call fails.

## Quality gates (CI)

Biome lint and format, TypeScript, Vitest with an 80% coverage minimum, production build, then a Docker build with a smoke test.

## Mock API

The demo account is `demo@example.com` / `password123`. In development MSW runs as a service worker. The hosted preview (`npm run build:preview`) answers from the same MSW handlers inside the page and uses hash routing.

## Branches

- `main`: V1 now, V2 after the v1.0 tag.
- `archive/jan-2026`: the old code, frozen.
- `release/v1`: created at the v1.0 tag, fixes only.
