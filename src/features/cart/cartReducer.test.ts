import { cartCount, cartReducer, cartTotal, emptyCart, parseSavedCart } from './cartReducer';

const lamp = { productId: 'p1', name: 'Lamp', priceCents: 1000, color: '#000000', stock: 3 };

describe('cartReducer', () => {
  it('adds, merges and caps quantity at stock', () => {
    let state = cartReducer(emptyCart, { type: 'add', line: lamp, quantity: 2 });
    state = cartReducer(state, { type: 'add', line: lamp, quantity: 5 });
    expect(state.lines).toEqual([{ ...lamp, quantity: 3 }]);
    expect(cartCount(state)).toBe(3);
    expect(cartTotal(state)).toBe(3000);
  });

  it('ignores adding a sold-out item', () => {
    expect(cartReducer(emptyCart, { type: 'add', line: { ...lamp, stock: 0 }, quantity: 1 })).toBe(
      emptyCart,
    );
  });

  it('sets quantity, removes at zero, removes and clears', () => {
    let state = cartReducer(emptyCart, { type: 'add', line: lamp, quantity: 1 });
    state = cartReducer(state, { type: 'setQuantity', productId: 'p1', quantity: 2 });
    expect(state.lines[0]?.quantity).toBe(2);
    expect(cartReducer(state, { type: 'setQuantity', productId: 'p1', quantity: 0 }).lines).toEqual(
      [],
    );
    expect(cartReducer(state, { type: 'remove', productId: 'p1' }).lines).toEqual([]);
    expect(cartReducer(state, { type: 'clear' })).toBe(emptyCart);
    expect(cartReducer(emptyCart, { type: 'clear' })).toBe(emptyCart);
  });
});

describe('parseSavedCart', () => {
  it('restores valid lines and drops broken ones', () => {
    const saved = JSON.stringify({ lines: [{ ...lamp, quantity: 1 }, { productId: 'x' }, null] });
    expect(parseSavedCart(saved).lines).toEqual([{ ...lamp, quantity: 1 }]);
  });

  it('returns an empty cart for missing or unreadable data', () => {
    expect(parseSavedCart(null)).toBe(emptyCart);
    expect(parseSavedCart('{oops')).toBe(emptyCart);
    expect(parseSavedCart('{"lines":5}')).toBe(emptyCart);
  });
});
