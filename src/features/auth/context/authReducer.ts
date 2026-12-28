import type { Session } from '@/lib/session';

export type AuthState =
  | { status: 'signed-out'; user: null }
  | { status: 'signed-in'; user: Session['user'] };

export type AuthAction = { type: 'signed-in'; session: Session } | { type: 'signed-out' };

export const signedOut: AuthState = { status: 'signed-out', user: null };

export function initAuthState(session: Session | null): AuthState {
  return session ? { status: 'signed-in', user: session.user } : signedOut;
}

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'signed-in':
      return { status: 'signed-in', user: action.session.user };
    case 'signed-out':
      return state.status === 'signed-out' ? state : signedOut;
  }
}
