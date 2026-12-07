import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { PRODUCTS, productPricePaise, type Product } from '@electromate/shared';

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface CartState {
  items: CartLine[];
}

type CartAction =
  | { type: 'add'; productId: number }
  | { type: 'setQuantity'; productId: number; quantity: number }
  | { type: 'remove'; productId: number }
  | { type: 'clear' }
  | { type: 'hydrate'; items: CartLine[] };

const clampQuantity = (quantity: number): number => Math.max(0, Math.min(99, Math.trunc(quantity)));
const validProduct = (productId: number): boolean => PRODUCTS.some((product) => product.id === productId);

export const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'add': {
      if (!validProduct(action.productId)) return state;
      const existing = state.items.find((item) => item.productId === action.productId);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.productId === action.productId ? { ...item, quantity: clampQuantity(item.quantity + 1) } : item,
          ),
        };
      }
      return { items: [...state.items, { productId: action.productId, quantity: 1 }] };
    }
    case 'setQuantity': {
      const quantity = clampQuantity(action.quantity);
      if (quantity === 0) return { items: state.items.filter((item) => item.productId !== action.productId) };
      if (!validProduct(action.productId)) return state;
      return {
        items: state.items.map((item) => (item.productId === action.productId ? { ...item, quantity } : item)),
      };
    }
    case 'remove':
      return { items: state.items.filter((item) => item.productId !== action.productId) };
    case 'clear':
      return { items: [] };
    case 'hydrate':
      return {
        items: action.items
          .filter((item) => validProduct(item.productId))
          .map((item) => ({ productId: item.productId, quantity: clampQuantity(item.quantity) }))
          .filter((item) => item.quantity > 0)
          .slice(0, 20),
      };
    default:
      return state;
  }
};

export const readStoredCart = (storage: Pick<Storage, 'getItem'> | null = typeof window !== 'undefined' ? window.localStorage : null): CartLine[] => {
  if (!storage) return [];
  try {
    const raw = storage.getItem('em-cart');
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry) => {
      if (!entry || typeof entry !== 'object') return [];
      const candidate = entry as { productId?: unknown; quantity?: unknown };
      if (typeof candidate.productId !== 'number' || typeof candidate.quantity !== 'number') return [];
      return [{ productId: candidate.productId, quantity: candidate.quantity }];
    });
  } catch {
    return [];
  }
};

const initialState = (): CartState => cartReducer({ items: [] }, { type: 'hydrate', items: readStoredCart() });

export interface CartContextValue {
  items: CartLine[];
  count: number;
  subtotalPaise: number;
  linesWithProducts: Array<CartLine & { product: Product; lineTotalPaise: number }>;
  addItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, initialState);

  useEffect(() => {
    try {
      window.localStorage.setItem('em-cart', JSON.stringify(state.items));
    } catch {
      // Storage may be unavailable or full; cart remains in memory.
    }
  }, [state.items]);

  const value = useMemo<CartContextValue>(() => {
    const linesWithProducts = state.items.flatMap((line) => {
      const product = PRODUCTS.find((entry) => entry.id === line.productId);
      if (!product) return [];
      return [{ ...line, product, lineTotalPaise: productPricePaise(product) * line.quantity }];
    });
    return {
      items: state.items,
      linesWithProducts,
      count: state.items.reduce((sum, line) => sum + line.quantity, 0),
      subtotalPaise: linesWithProducts.reduce((sum, line) => sum + line.lineTotalPaise, 0),
      addItem: (productId) => dispatch({ type: 'add', productId }),
      setQuantity: (productId, quantity) => dispatch({ type: 'setQuantity', productId, quantity }),
      removeItem: (productId) => dispatch({ type: 'remove', productId }),
      clearCart: () => dispatch({ type: 'clear' }),
    };
  }, [state.items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = (): CartContextValue => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
};
