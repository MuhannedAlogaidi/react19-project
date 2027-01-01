import { create } from 'zustand';

export type ToastTone = 'info' | 'ok' | 'error';

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastStore {
  toasts: Toast[];
  show: (message: string, tone?: ToastTone) => number;
  dismiss: (id: number) => void;
  clear: () => void;
}

/** How long a toast stays, in milliseconds. */
export const TOAST_MS = 5000;
const MAX_TOASTS = 3;
let nextId = 1;

/** UI state for short messages that are not tied to one page. */
export const useToastStore = create<ToastStore>()((set, get) => ({
  toasts: [],
  show: (message, tone = 'info') => {
    // The same message twice in a row shows once.
    const same = get().toasts.find((t) => t.message === message);
    if (same) return same.id;
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }].slice(-MAX_TOASTS) }));
    setTimeout(() => get().dismiss(id), TOAST_MS);
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

/** Shows a toast from outside React (the API client, the query cache). */
export const toast = (message: string, tone?: ToastTone) =>
  useToastStore.getState().show(message, tone);
