import { toast } from '@/features/ui/toastStore';
import { QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './http';

/** Client errors (4xx) will not change on a retry, so only other failures retry. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

/** One cache of server data for the app. Tests make a fresh one per render. */
export function createQueryClient(options: { retry?: boolean } = {}) {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (_error, query) => {
        // A first load that fails shows the page's error screen. A refresh or
        // "next page" that fails keeps what is on screen and says so here.
        if (query.state.data !== undefined) {
          toast('Could not load the latest data. Showing what was loaded before.', 'error');
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: options.retry === false ? false : shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}
