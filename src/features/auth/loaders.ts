import { ApiError } from '@/lib/http';
import { sessionStore } from '@/lib/session';
import { type LoaderFunctionArgs, redirect } from 'react-router';
import { authApi } from './api';

/**
 * On the first load (and after a reload) a stored session is checked with the
 * server once. A token the server no longer accepts is cleared (the http
 * client does that on a 401), so the app never shows a "signed in" state
 * without a valid user. Route loaders run in parallel, so every auth loader
 * waits for this same check before it decides anything.
 */
let check: Promise<void> | null = null;

async function verifyStoredSession(): Promise<void> {
  const session = sessionStore.read();
  if (!session) return;
  try {
    const { user } = await authApi.me();
    // Only refresh if nothing changed while the request was in flight.
    if (sessionStore.read()?.token === session.token) {
      sessionStore.write({ token: session.token, user });
    }
  } catch (error) {
    // A 401 already cleared the session. Other failures (offline, a bad
    // response) keep it for now; the next API call checks it again.
    if (!(error instanceof ApiError)) throw error;
  }
}

export function ensureSessionChecked(): Promise<void> {
  check ??= verifyStoredSession();
  return check;
}

/** Lets tests start each run as a fresh page load. */
export function resetSessionCheck() {
  check = null;
}

export async function sessionLoader() {
  await ensureSessionChecked();
  return null;
}

export function safeRedirectTarget(value: string | null): string {
  // Only paths inside this app, never another site.
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/dashboard';
}

export async function requireAuth({ request }: LoaderFunctionArgs) {
  await ensureSessionChecked();
  if (sessionStore.read()) return null;
  const url = new URL(request.url);
  const params = new URLSearchParams({ redirectTo: url.pathname + url.search });
  throw redirect(`/login?${params}`);
}

export async function redirectIfSignedIn({ request }: LoaderFunctionArgs) {
  await ensureSessionChecked();
  if (!sessionStore.read()) return null;
  const redirectTo = new URL(request.url).searchParams.get('redirectTo');
  throw redirect(safeRedirectTarget(redirectTo));
}
