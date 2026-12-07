import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CartProvider } from '../src/context/CartContext';
import { CartDrawer } from '../src/components/Cart/CartDrawer';

const renderDrawer = (open = true, onClose = vi.fn()) =>
  render(
    <CartProvider>
      <CartDrawer open={open} onClose={onClose} />
    </CartProvider>,
  );

describe('CartDrawer', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the exact empty message', () => {
    renderDrawer();
    expect(screen.getByText('Your cart is empty. Add something from the catalogue.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Checkout' })).toBeDisabled();
  });

  it('changes quantity and removes a persisted line', async () => {
    window.localStorage.setItem('em-cart', JSON.stringify([{ productId: 0, quantity: 1 }]));
    const user = userEvent.setup();
    renderDrawer();

    expect(screen.getByText('Servo Motor 750W')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Servo Motor 750W' }));
    expect(screen.getByLabelText('Quantity 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('Your cart is empty. Add something from the catalogue.')).toBeInTheDocument();
  });

  it('closes with Escape and the close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderDrawer(true, onClose);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Close cart' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('moves to checkout details when checkout is available', async () => {
    window.localStorage.setItem('em-cart', JSON.stringify([{ productId: 0, quantity: 1 }]));
    const user = userEvent.setup();
    renderDrawer();
    await user.click(screen.getByRole('button', { name: 'Checkout' }));
    expect(screen.getByRole('heading', { name: 'Your details' })).toBeInTheDocument();
    expect(screen.getByText('Order summary')).toBeInTheDocument();
  });
});
