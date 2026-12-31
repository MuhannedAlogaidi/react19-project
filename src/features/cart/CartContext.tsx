import { storage } from '@/lib/storage';
import { type ReactNode, createContext, use, useEffect, useMemo, useReducer } from 'react';
import {
  type CartAction,
  type CartState,
  cartCount,
  cartReducer,
  cartTotal,
  parseSavedCart,
} from './cartReducer';

export const CART_KEY = 'app.cart';

interface CartContextValue {
  state: CartState;
  count: number;
  totalCents: number;
  dispatch: (action: CartAction) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, null, () =>
    parseSavedCart(storage.get(CART_KEY)),
  );

  useEffect(() => {
    storage.set(CART_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo(
    () => ({ state, count: cartCount(state), totalCents: cartTotal(state), dispatch }),
    [state],
  );
  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const context = use(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>.');
  return context;
}
