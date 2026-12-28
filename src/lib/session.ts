import { UserSchema } from '@/features/auth/schemas';
import { z } from 'zod';

/**
 * The signed-in session lives under ONE storage key, so the token and the user
 * are always saved, restored and cleared together. A stored token without a
 * user (the old bug after a reload) is treated as no session at all.
 */
export const SESSION_KEY = 'app.session';

const SessionSchema = z.object({
  token: z.string().min(1),
  user: UserSchema,
});

export type Session = z.infer<typeof SessionSchema>;

/**
 * localStorage can be missing or throw (private mode, sandboxed frames).
 * Then the session lives in memory for this page only.
 */
const memory = new Map<string, string>();
const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return memory.get(key) ?? null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      memory.set(key, value);
    }
  },
  remove(key: string) {
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      // nothing else to clear
    }
  },
};

type Listener = (session: Session | null) => void;
const listeners = new Set<Listener>();

function notify(session: Session | null) {
  for (const listener of listeners) listener(session);
}

export const sessionStore = {
  read(): Session | null {
    const raw = storage.get(SESSION_KEY);
    if (raw === null) return null;
    try {
      const parsed = SessionSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    } catch {
      // fall through: unreadable JSON
    }
    storage.remove(SESSION_KEY);
    return null;
  },

  write(session: Session): void {
    storage.set(SESSION_KEY, JSON.stringify(SessionSchema.parse(session)));
    notify(session);
  },

  clear(): void {
    storage.remove(SESSION_KEY);
    notify(null);
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
