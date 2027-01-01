import { act } from '@testing-library/react';
import { CART_KEY, useCartStore } from './cartStore';

const lamp = { productId: 'p1', name: 'Lamp', priceCents: 1000, color: '#000000', stock: 3 };

describe('cart store', () => {
  it('saves lines in the V1 shape and loads them back', async () => {
    useCartStore.getState().add(lamp, 2);
    expect(JSON.parse(localStorage.getItem(CART_KEY) ?? '')).toEqual({
      lines: [{ ...lamp, quantity: 2 }],
    });
    useCartStore.setState({ lines: [] }, false);
    localStorage.setItem(CART_KEY, JSON.stringify({ lines: [{ ...lamp, quantity: 1 }] }));
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().lines).toEqual([{ ...lamp, quantity: 1 }]);
  });

  it('drops a saved cart that does not look right', async () => {
    localStorage.setItem(CART_KEY, '{"lines":[{"productId":1}]}');
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().lines).toEqual([]);
  });

  it('runs every action through the reducer', () => {
    const cart = useCartStore.getState();
    cart.add(lamp, 5);
    expect(useCartStore.getState().lines[0]?.quantity).toBe(3);
    cart.setQuantity('p1', 1);
    expect(useCartStore.getState().lines[0]?.quantity).toBe(1);
    cart.remove('p1');
    expect(useCartStore.getState().lines).toEqual([]);
    cart.add(lamp, 1);
    cart.clear();
    expect(useCartStore.getState().lines).toEqual([]);
  });

  it('picks up a change made in another tab', async () => {
    localStorage.setItem(CART_KEY, JSON.stringify({ lines: [{ ...lamp, quantity: 2 }] }));
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: CART_KEY }));
    });
    expect(useCartStore.getState().lines).toEqual([{ ...lamp, quantity: 2 }]);
  });
});
