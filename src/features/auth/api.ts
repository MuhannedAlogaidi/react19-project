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

  register: (input: { name: string; email: string; password: string }) =>
    api.request('/api/auth/register', { method: 'POST', body: input, schema: AuthResponseSchema }),

  updateProfile: (input: { name: string }) =>
    api.request('/api/auth/me', { method: 'PATCH', body: input, schema: MeResponseSchema }),

  logout: () => api.request('/api/auth/logout', { method: 'POST', schema: OkResponseSchema }),
};
