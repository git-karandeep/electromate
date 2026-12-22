import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PRODUCTS } from '@electromate/shared';
import { CartProvider } from '../src/context/CartContext';
import { CartButton } from '../src/components/Cart/CartButton';
import { Flipbook } from '../src/components/Catalogue/Flipbook';
import { ProductPage } from '../src/components/Catalogue/ProductPage';

interface MockFlipInstance {
  currentPage: number;
  destroyed: boolean;
  flipCalls: number[];
  flip(index: number): void;
  flipNext(): void;
  flipPrev(): void;
  update(): void;
  destroy(): void;
}

const pageFlipMocks = vi.hoisted(() => ({ instances: [] as MockFlipInstance[] }));

vi.mock('page-flip', () => {
  class MockPageFlip implements MockFlipInstance {
    currentPage = 0;
    destroyed = false;
    flipCalls: number[] = [];
    private flipHandler?: (event: { data: number }) => void;

    constructor(element: HTMLElement) {
      element.addEventListener('mousedown', () => this.flipNext());
      pageFlipMocks.instances.push(this);
    }

    loadFromHTML(): void {}

    on(event: string, handler: (event: { data: number }) => void): void {
      if (event === 'flip') this.flipHandler = handler;
    }

    private emit(index: number): void {
      this.currentPage = index;
      this.flipHandler?.({ data: index });
    }

    flip(index: number): void {
      this.flipCalls.push(index);
      this.emit(index);
    }

    flipNext(): void {
      this.emit(this.currentPage + 1);
    }

    flipPrev(): void {
      this.emit(Math.max(0, this.currentPage - 1));
    }

    update(): void {}

    destroy(): void {
      this.destroyed = true;
    }
  }

  return { PageFlip: MockPageFlip, default: { PageFlip: MockPageFlip } };
});

describe('ProductPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    pageFlipMocks.instances.length = 0;
  });

  it('renders authoritative product copy, INR price, artwork, and availability', () => {
    const product = PRODUCTS[8];
    if (!product) throw new Error('Missing stabilizer fixture');
    render(<ProductPage product={product} />);

    expect(screen.getByText('Voltage Stabilizer (Voltage Regulator)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Voltage Stabilizer 500VA' })).toBeInTheDocument();
    expect(document.querySelector('.product-page-inner > p')).toHaveTextContent('Reliable voltage regulation from surges and dips.');
    expect(document.querySelector('.product-page-inner > p br')).toBeInTheDocument();
    expect(screen.getByText('Specs:').tagName).toBe('STRONG');
    expect(screen.getByText(/multi-phase input, copper winding, spike protection, high-voltage cutoff\./)).toBeInTheDocument();
    expect(screen.getByText('₹849.00')).toBeInTheDocument();
    expect(screen.getByText('In stock')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(document.querySelector('.product-art img, .product-art svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Add Voltage Stabilizer 500VA to cart' })).toBeInTheDocument();
  });

  it('uses the exact green and amber availability indicator colors', () => {
    const inStock = PRODUCTS[0];
    const limited = PRODUCTS[3];
    if (!inStock || !limited) throw new Error('Missing availability fixtures');
    const { rerender } = render(<ProductPage product={inStock} />);
    expect(document.querySelector('.availability')).not.toHaveClass('limited');

    rerender(<ProductPage product={limited} />);
    expect(screen.getByText('Only 11 left')).toBeInTheDocument();
    expect(document.querySelector('.availability')).toHaveClass('limited');

    const stylesheet = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/catalogue.css'), 'utf8');
    expect(stylesheet).toMatch(/\.availability i \{[^}]*background:\s*#2fb67c/i);
    expect(stylesheet).toMatch(/\.availability\.limited i \{[^}]*background:\s*#e8a33a/i);
  });

  it('adds to the cart, shows timed green check feedback, updates the count, and preserves the page', async () => {
    render(
      <CartProvider>
        <Flipbook />
        <CartButton onClick={() => undefined} />
      </CartProvider>,
    );

    await waitFor(() => expect(pageFlipMocks.instances).toHaveLength(1));
    const flip = pageFlipMocks.instances[0];
    if (!flip) throw new Error('PageFlip was not initialized');

    const stabilizerTab = screen.getByRole('button', { name: 'Voltage Stabilizer (Voltage Regulator)' });
    fireEvent.click(stabilizerTab);
    expect(flip.flipCalls).toEqual([9]);
    expect(flip.currentPage).toBe(9);

    vi.useFakeTimers();
    try {
      const addButton = screen.getByRole('button', { name: 'Add Voltage Stabilizer 500VA to cart' });
      fireEvent.pointerDown(addButton);
      fireEvent.mouseDown(addButton);
      fireEvent.click(addButton);

      expect(flip.currentPage).toBe(9);
      expect(flip.flipCalls).toEqual([9]);
      expect(addButton).toHaveClass('ok');
      expect(screen.getByLabelText('1 cart items')).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1099);
      });
      expect(addButton).toHaveClass('ok');
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(addButton).not.toHaveClass('ok');
    } finally {
      vi.useRealTimers();
    }
  });
});
