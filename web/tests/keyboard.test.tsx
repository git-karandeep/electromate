import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

interface MockFlipInstance {
  currentPage: number;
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
    private flipHandler?: (event: { data: number }) => void;

    constructor() {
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
      this.emit(index);
    }

    flipNext(): void {
      this.emit(Math.min(17, this.currentPage + 1));
    }

    flipPrev(): void {
      this.emit(Math.max(0, this.currentPage - 1));
    }

    update(): void {}

    destroy(): void {}
  }

  return { PageFlip: MockPageFlip, default: { PageFlip: MockPageFlip } };
});

describe('keyboard operability and focus management', () => {
  beforeEach(() => {
    window.localStorage.clear();
    pageFlipMocks.instances.length = 0;
  });

  it('operates catalogue controls by keyboard and arrow keys', async () => {
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(pageFlipMocks.instances).toHaveLength(1));
    const flip = pageFlipMocks.instances[0];
    if (!flip) throw new Error('PageFlip was not initialized');

    const next = screen.getByRole('button', { name: 'Next page' });
    next.focus();
    await user.keyboard('{Enter}');
    expect(flip.currentPage).toBe(1);
    expect(await screen.findByText('Pages 2–3')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(flip.currentPage).toBe(2);
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(flip.currentPage).toBe(1);

    const previous = screen.getByRole('button', { name: 'Previous page' });
    previous.focus();
    await user.keyboard('{Enter}');
    expect(flip.currentPage).toBe(0);
    expect(screen.getByText('Cover')).toBeInTheDocument();
  });

  it('opens and closes the cart by keyboard and restores focus to the cart trigger', async () => {
    const user = userEvent.setup();
    render(<App />);

    const trigger = screen.getByRole('button', { name: 'Open cart' });
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('dialog', { name: 'Shopping cart' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus());

    await user.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());

    await user.keyboard('{Enter}');
    const close = await screen.findByRole('button', { name: 'Close cart' });
    close.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('moves focus to the checkout heading and traps tab order inside the drawer', async () => {
    window.localStorage.setItem('em-cart', JSON.stringify([{ productId: 0, quantity: 1 }]));
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Open cart' }));
    await user.click(screen.getByRole('button', { name: 'Checkout' }));
    const heading = screen.getByRole('heading', { name: 'Your details' });
    await waitFor(() => expect(heading).toHaveFocus());

    const close = screen.getByRole('button', { name: 'Close cart' });
    close.focus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('button', { name: 'Place order' })).toHaveFocus();

    const placeOrder = screen.getByRole('button', { name: 'Place order' });
    placeOrder.focus();
    await user.keyboard('{Tab}');
    expect(close).toHaveFocus();
  });
});
