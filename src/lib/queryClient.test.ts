import { ApiError } from './http';
import { createQueryClient, shouldRetry } from './queryClient';

describe('query client', () => {
  it('does not retry client errors', () => {
    expect(shouldRetry(0, new ApiError(404, 'Not found'))).toBe(false);
    expect(shouldRetry(0, new ApiError(401, 'Signed out'))).toBe(false);
  });

  it('retries other failures twice', () => {
    expect(shouldRetry(0, new ApiError(0, 'Offline'))).toBe(true);
    expect(shouldRetry(1, new ApiError(503, 'Busy'))).toBe(true);
    expect(shouldRetry(2, new Error('boom'))).toBe(false);
  });

  it('can turn retries off for tests', () => {
    expect(createQueryClient({ retry: false }).getDefaultOptions().queries?.retry).toBe(false);
    expect(createQueryClient().getDefaultOptions().queries?.retry).toBe(shouldRetry);
  });
});
