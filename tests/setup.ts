import '@testing-library/jest-dom/vitest';
import { resetSessionCheck } from '@/features/auth/loaders';
import { resetMockApi } from '@/mocks/handlers';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockApi();
  resetSessionCheck();
  localStorage.clear();
});
afterAll(() => server.close());
