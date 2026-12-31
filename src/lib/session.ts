import { UserSchema } from '@/features/auth/schemas';
import { z } from 'zod';
import { storage } from './storage';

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
