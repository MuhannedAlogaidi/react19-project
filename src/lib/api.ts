import { API_ORIGIN, IS_PREVIEW, MOCK_ORIGIN } from './config';
import { createHttpClient } from './http';
import { sessionStore } from './session';

// The preview build answers from the in-page mock API. The import sits behind
// a build-time flag, so production bundles never include the mock code.
const transport = IS_PREVIEW
  ? async (request: Request) => (await import('@/mocks/mockFetch')).mockFetch(request)
  : (request: Request) => fetch(request);

/** The app's single HTTP client. */
export const api = createHttpClient({
  origin: IS_PREVIEW ? MOCK_ORIGIN : API_ORIGIN,
  fetch: transport,
  getToken: () => sessionStore.read()?.token ?? null,
  onUnauthorized: () => sessionStore.clear(),
});
