import { toast } from '@/features/ui/toastStore';
import { API_ORIGIN, MOCK_ORIGIN, USE_PAGE_MOCKS } from './config';
import { createHttpClient } from './http';
import { sessionStore } from './session';

// The preview and E2E builds answer from the in-page mock API. The import sits behind
// a build-time flag, so production bundles never include the mock code.
const transport = USE_PAGE_MOCKS
  ? async (request: Request) => (await import('@/mocks/mockFetch')).mockFetch(request)
  : (request: Request) => fetch(request);

/** The app's single HTTP client. */
export const api = createHttpClient({
  origin: USE_PAGE_MOCKS ? MOCK_ORIGIN : API_ORIGIN,
  fetch: transport,
  getToken: () => sessionStore.read()?.token ?? null,
  onUnauthorized: () => {
    if (!sessionStore.read()) return;
    sessionStore.clear();
    toast('Your session has ended. Please sign in again.', 'error');
  },
});
