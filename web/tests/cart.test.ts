import { describe, expect, it } from 'vitest';
import { cartReducer, readStoredCart } from '../src/context/CartContext';

describe('cart reducer', () => {
  it('adds and merges products up to quantity 99', () => {
    let state = cartReducer({ items: [] }, { type: 'add', productId: 0 });
    state = cartReducer(state, { type: 'add', productId: 0 });
    expect(state.items).toEqual([{ productId: 0, quantity: 2 }]);
    state = cartReducer(state, { type: 'setQuantity', productId: 0, quantity: 150 });
    expect(state.items[0]?.quantity).toBe(99);
  });

  it('removes lines at zero quantity and by remove action', () => {
    let state = cartReducer({ items: [{ productId: 0, quantity: 1 }] }, { type: 'setQuantity', productId: 0, quantity: 0 });
    expect(state.items).toEqual([]);
    state = cartReducer({ items: [{ productId: 1, quantity: 2 }] }, { type: 'remove', productId: 1 });
    expect(state.items).toEqual([]);
  });

  it('hydrates safely and drops invalid or outdated products', () => {
    const state = cartReducer({ items: [] }, { type: 'hydrate', items: [
      { productId: 0, quantity: 2 },
      { productId: 999, quantity: 3 },
      { productId: 1, quantity: 0 },
    ]});
    expect(state.items).toEqual([{ productId: 0, quantity: 2 }]);
  });
});

describe('stored cart reading', () => {
  it('returns an empty cart for corrupted storage', () => {
    expect(readStoredCart({ getItem: () => '{broken' })).toEqual([]);
    expect(readStoredCart({ getItem: () => '{"not":"array"}' })).toEqual([]);
  });

  it('returns valid stored line shapes', () => {
    expect(readStoredCart({ getItem: () => '[{"productId":2,"quantity":3}]' })).toEqual([{ productId: 2, quantity: 3 }]);
  });
});
