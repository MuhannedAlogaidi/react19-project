import { storage } from '@/lib/storage';
import { create } from 'zustand';
import { type PersistStorage, persist } from 'zustand/middleware';
import {
  type CartLine,
  type CartState,
  cartCount,
  cartReducer,
  cartTotal,
  emptyCart,
  parseSavedCart,
} from './cartReducer';

export const CART_KEY = 'app.cart';

interface CartActions {
  add: (line: Omit<CartLine, 'quantity'>, quantity: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export type CartStore = CartState & CartActions;

/**
 * Saves only the lines, in the same shape V1 used ({ lines: [...] }), so a
 * cart saved by V1 still loads. Every saved line is checked on the way in.
 */
const cartStorage: PersistStorage<CartState> = {
  getItem: (name) => ({ state: parseSavedCart(storage.get(name)), version: 0 }),
  setItem: (name, value) => storage.set(name, JSON.stringify({ lines: value.state.lines })),
  removeItem: (name) => storage.remove(name),
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      ...emptyCart,
      add: (line, quantity) => set((s) => cartReducer(s, { type: 'add', line, quantity })),
      setQuantity: (productId, quantity) =>
        set((s) => cartReducer(s, { type: 'setQuantity', productId, quantity })),
      remove: (productId) => set((s) => cartReducer(s, { type: 'remove', productId })),
      clear: () => set((s) => cartReducer(s, { type: 'clear' })),
    }),
    {
      name: CART_KEY,
      storage: cartStorage,
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

// A change made in another tab shows here too.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === CART_KEY) void useCartStore.persist.rehydrate();
  });
}

/** Selectors: each component re-renders only when the value it reads changes. */
export const useCartLines = () => useCartStore((s) => s.lines);
export const useCartCount = () => useCartStore((s) => cartCount(s));
export const useCartTotal = () => useCartStore((s) => cartTotal(s));
export const useCartQuantity = (productId: string) =>
  useCartStore((s) => s.lines.find((l) => l.productId === productId)?.quantity ?? 0);
export const useCartActions = () => {
  const { add, setQuantity, remove, clear } = useCartStore.getState();
  return { add, setQuantity, remove, clear };
};
