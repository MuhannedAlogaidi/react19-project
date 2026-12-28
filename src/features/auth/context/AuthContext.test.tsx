import { sessionStore } from '@/lib/session';
import { DEMO_PASSWORD, DEMO_USER } from '@/mocks/data';
import { act, renderHook } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { server } from '../../../../tests/server';
import { AuthProvider, useAuth } from './AuthContext';
import { authReducer, signedOut } from './authReducer';

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthProvider', () => {
  it('signs in and saves the session', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.state.status).toBe('signed-out');
    await act(() => result.current.login({ email: DEMO_USER.email, password: DEMO_PASSWORD }));
    expect(result.current.state).toEqual({ status: 'signed-in', user: DEMO_USER });
    expect(sessionStore.read()?.user).toEqual(DEMO_USER);
  });

  it('starts signed in when a valid session is stored', () => {
    sessionStore.write({ token: 'mock-token-x', user: DEMO_USER });
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.state.status).toBe('signed-in');
  });

  it('clears the local session even when the logout request fails', async () => {
    sessionStore.write({ token: 'mock-token-x', user: DEMO_USER });
    server.use(http.post('*/api/auth/logout', () => HttpResponse.error()));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(() => result.current.logout());
    expect(result.current.state.status).toBe('signed-out');
    expect(sessionStore.read()).toBeNull();
  });

  it('follows session changes made outside React (a 401 from the API)', () => {
    sessionStore.write({ token: 'mock-token-x', user: DEMO_USER });
    const { result } = renderHook(() => useAuth(), { wrapper });
    act(() => sessionStore.clear());
    expect(result.current.state.status).toBe('signed-out');
  });

  it('throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used inside <AuthProvider>.',
    );
  });
});

describe('authReducer', () => {
  it('keeps the same state object when already signed out', () => {
    expect(authReducer(signedOut, { type: 'signed-out' })).toBe(signedOut);
  });
});
