import '@testing-library/jest-dom/vitest';
import { resetSessionCheck } from '@/features/auth/loaders';
import { useCartStore } from '@/features/cart/cartStore';
import { useToastStore } from '@/features/ui/toastStore';
import { resetMockApi } from '@/mocks/handlers';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

// Pages load as lazy chunks, so the first render of each page can take a
// moment on a busy CI machine. Wait up to 3 s instead of 1 s.
configure({ asyncUtilTimeout: 3000 });

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockApi();
  resetSessionCheck();
  useCartStore.setState({ lines: [] });
  useToastStore.getState().clear();
  localStorage.clear();
});
afterAll(() => server.close());
