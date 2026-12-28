import { sessionStore } from '@/lib/session';
import {
  type ReactNode,
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { authApi } from '../api';
import type { Credentials } from '../schemas';
import { type AuthState, authReducer, initAuthState } from './authReducer';

interface AuthContextValue {
  state: AuthState;
  login: (credentials: Credentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, null, () => initAuthState(sessionStore.read()));

  // The session store is the source of truth that route loaders also read.
  // Any change (login, logout, a 401 from the API) is mirrored into React state.
  useEffect(
    () =>
      sessionStore.subscribe((session) =>
        dispatch(session ? { type: 'signed-in', session } : { type: 'signed-out' }),
      ),
    [],
  );

  const login = useCallback(async (credentials: Credentials) => {
    const session = await authApi.login(credentials);
    sessionStore.write(session);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The server call can fail (offline, expired token). The local session
      // is cleared anyway, so the user is never stuck signed in.
    } finally {
      sessionStore.clear();
    }
  }, []);

  const value = useMemo(() => ({ state, login, logout }), [state, login, logout]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
