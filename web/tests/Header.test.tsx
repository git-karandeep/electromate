import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CartProvider } from '../src/context/CartContext';
import { Header } from '../src/components/layout/Header';

const renderHeader = (onOpenCart = () => undefined) => {
  const cartButtonRef: { current: HTMLButtonElement | null } = { current: null };
  return render(
    <CartProvider>
      <Header onOpenCart={onOpenCart} cartButtonRef={cartButtonRef} />
    </CartProvider>,
  );
};

describe('Header navigation', () => {
  beforeEach(() => window.localStorage.clear());

  it('uses plain hash section links in desktop and mobile navigation', () => {
    renderHeader();
    const expected = [
      ['Home', '#home'],
      ['Products', '#products'],
      ['Categories', '#categories'],
      ['About Us', '#about'],
      ['Contact', '#contact'],
    ] as const;

    const desktop = document.querySelector('.desktop-nav');
    const mobile = document.querySelector('.mobile-nav');
    expect(desktop).not.toBeNull();
    expect(mobile).not.toBeNull();
    for (const nav of [desktop, mobile]) {
      if (!(nav instanceof HTMLElement)) throw new Error('Missing navigation');
      const scoped = within(nav);
      for (const [label, href] of expected) {
        expect(scoped.getByRole('link', { name: label })).toHaveAttribute('href', href);
      }
    }
  });

  it('points search and account icons at Products and Contact only', () => {
    renderHeader();
    expect(screen.getByRole('link', { name: 'Search products' })).toHaveAttribute('href', '#products');
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '#contact');
  });

  it('exposes cart access and the current count badge', async () => {
    window.localStorage.setItem('em-cart', JSON.stringify([
      { productId: 0, quantity: 2 },
      { productId: 1, quantity: 1 },
    ]));
    const onOpenCart = vi.fn();
    const user = userEvent.setup();
    renderHeader(onOpenCart);

    const cart = screen.getByRole('button', { name: 'Open cart' });
    expect(screen.getByLabelText('3 cart items')).toHaveTextContent('3');
    await user.click(cart);
    expect(onOpenCart).toHaveBeenCalledTimes(1);
  });

  it('opens and closes the mobile menu with correct aria-expanded state', async () => {
    const user = userEvent.setup();
    renderHeader();
    const menu = screen.getByRole('button', { name: 'Menu' });
    const mobile = document.querySelector('.mobile-nav');
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(mobile).not.toHaveClass('open');

    await user.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    expect(mobile).toHaveClass('open');

    if (!(mobile instanceof HTMLElement)) throw new Error('Missing mobile navigation');
    await user.click(within(mobile).getByRole('link', { name: 'Products' }));
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(mobile).not.toHaveClass('open');
  });
});
