import { api } from '@/lib/api';
import {
  AuthResponseSchema,
  type Credentials,
  MeResponseSchema,
  OkResponseSchema,
} from './schemas';

export const authApi = {
  login: (credentials: Credentials) =>
    api.request('/api/auth/login', {
      method: 'POST',
      body: credentials,
      schema: AuthResponseSchema,
    }),

  me: (signal?: AbortSignal) =>
    api.request(
      '/api/auth/me',
      signal ? { schema: MeResponseSchema, signal } : { schema: MeResponseSchema },
    ),

  logout: () => api.request('/api/auth/logout', { method: 'POST', schema: OkResponseSchema }),
};
