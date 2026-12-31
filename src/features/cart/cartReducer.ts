/** One line in the cart. Price and name are copied when added, for display. */
export interface CartLine {
  productId: string;
  name: string;
  priceCents: number;
  color: string;
  stock: number;
  quantity: number;
}

export type CartState = { lines: CartLine[] };

export type CartAction =
  | { type: 'add'; line: Omit<CartLine, 'quantity'>; quantity: number }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' };

export const emptyCart: CartState = { lines: [] };

const clamp = (quantity: number, stock: number) =>
  Math.max(0, Math.min(Math.floor(quantity), stock));

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const existing = state.lines.find((l) => l.productId === action.line.productId);
      const quantity = clamp((existing?.quantity ?? 0) + action.quantity, action.line.stock);
      if (quantity === 0) return state;
      const line = { ...action.line, quantity };
      return existing
        ? { lines: state.lines.map((l) => (l.productId === line.productId ? line : l)) }
        : { lines: [...state.lines, line] };
    }
    case 'setQuantity': {
      const lines = state.lines
        .map((l) =>
          l.productId === action.productId
            ? { ...l, quantity: clamp(action.quantity, l.stock) }
            : l,
        )
        .filter((l) => l.quantity > 0);
      return { lines };
    }
    case 'remove':
      return { lines: state.lines.filter((l) => l.productId !== action.productId) };
    case 'clear':
      return state.lines.length === 0 ? state : emptyCart;
  }
}

export const cartCount = (state: CartState) => state.lines.reduce((n, l) => n + l.quantity, 0);
export const cartTotal = (state: CartState) =>
  state.lines.reduce((n, l) => n + l.priceCents * l.quantity, 0);

function isLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.productId === 'string' &&
    typeof v.name === 'string' &&
    typeof v.color === 'string' &&
    Number.isInteger(v.priceCents) &&
    Number.isInteger(v.stock) &&
    Number.isInteger(v.quantity) &&
    (v.quantity as number) > 0
  );
}

/** Restores a saved cart, dropping anything that does not look like a cart line. */
export function parseSavedCart(raw: string | null): CartState {
  if (!raw) return emptyCart;
  try {
    const data: unknown = JSON.parse(raw);
    const lines = (data as { lines?: unknown }).lines;
    return Array.isArray(lines) ? { lines: lines.filter(isLine) } : emptyCart;
  } catch {
    return emptyCart;
  }
}
