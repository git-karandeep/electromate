import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES } from '@electromate/shared';
import { CartProvider } from '../src/context/CartContext';
import { Flipbook } from '../src/components/Catalogue/Flipbook';

type MockedPageFlip = {
  options: Record<string, unknown>;
  loadFromHTML: ReturnType<typeof vi.fn>;
  on: ReturnType<typeof vi.fn>;
  flipNext: ReturnType<typeof vi.fn>;
  flipPrev: ReturnType<typeof vi.fn>;
  flip: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
};

const pageFlipMock = vi.hoisted(() => ({
  instances: [] as MockedPageFlip[],
  failConstruction: false,
}));

vi.mock('page-flip', () => {
  class PageFlip {
    options: Record<string, unknown>;
    loadFromHTML = vi.fn();
    on = vi.fn();
    flipNext = vi.fn();
    flipPrev = vi.fn();
    flip = vi.fn();
    update = vi.fn();
    destroy = vi.fn();

    constructor(_element: HTMLElement, options: Record<string, unknown>) {
      if (pageFlipMock.failConstruction) throw new Error('mock construction failure');
      this.options = options;
      pageFlipMock.instances.push(this as unknown as MockedPageFlip);
    }
  }

  return { PageFlip };
});

const renderFlipbook = async () => {
  const user = userEvent.setup();
  render(
    <CartProvider>
      <Flipbook />
    </CartProvider>,
  );
  await waitFor(() => expect(pageFlipMock.instances).toHaveLength(1));
  return { user, instance: pageFlipMock.instances[0]! };
};

describe('Flipbook interactions and failure handling', () => {
  beforeEach(() => {
    window.localStorage.clear();
    pageFlipMock.instances.length = 0;
    pageFlipMock.failConstruction = false;
  });

  it('initializes explicit mouse, touch, swipe, edge-click, and portrait page-turn behavior', async () => {
    const { instance } = await renderFlipbook();

    expect(instance.options).toMatchObject({
      size: 'stretch',
      showCover: true,
      usePortrait: true,
      useMouseEvents: true,
      disableFlipByClick: false,
      clickEventForward: true,
      mobileScrollSupport: false,
      swipeDistance: 25,
    });
    expect(instance.loadFromHTML).toHaveBeenCalledTimes(1);
    expect(instance.loadFromHTML.mock.calls[0]?.[0]).toHaveLength(18);
  });

  it('wires previous/next controls, arrow keys, and category jumps to the flipbook', async () => {
    const { user, instance } = await renderFlipbook();

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(instance.flipNext).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(instance.flipPrev).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(instance.flipNext).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(instance.flipPrev).toHaveBeenCalledTimes(2);

    const expectedCategoryPages = [1, 3, 7, 9, 13, 16];
    for (const [categoryIndex, expectedPage] of expectedCategoryPages.entries()) {
      await user.click(screen.getByRole('button', { name: CATEGORIES[categoryIndex]!.name }));
      expect(instance.flip).toHaveBeenLastCalledWith(expectedPage);
    }
  });

  it('fails silently when fullscreen is unsupported and keeps catalogue controls available', async () => {
    const { user, instance } = await renderFlipbook();

    await user.click(screen.getByRole('button', { name: 'Full-screen catalogue' }));

    expect(screen.getByText('Cover')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    expect(instance.destroy).not.toHaveBeenCalled();
  });

  it('shows the exact recovery copy when catalogue initialization fails', async () => {
    pageFlipMock.failConstruction = true;
    render(
      <CartProvider>
        <Flipbook />
      </CartProvider>,
    );

    const messages = await screen.findAllByText('The catalogue could not load. Check your connection and refresh.');
    expect(messages.length).toBeGreaterThan(0);
  });
});
