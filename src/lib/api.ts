import { toast } from '@/features/ui/toastStore';
import { API_ORIGIN, MOCK_ORIGIN, USE_PAGE_MOCKS } from './config';
import { createHttpClient } from './http';
import { sessionStore } from './session';

// The preview and E2E builds answer from the in-page mock API. The mode check
// is written out here (not imported) so the bundler sees it is false in
// production and leaves the mock chunks out of the build.
const pageMocks = import.meta.env.MODE === 'preview' || import.meta.env.MODE === 'e2e';
const transport = pageMocks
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
