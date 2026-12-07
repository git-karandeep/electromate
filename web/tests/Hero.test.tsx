import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HERO_WORDS } from '@electromate/shared';
import { Hero } from '../src/components/Hero/Hero';

describe('Hero glitch sequence', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('cycles the exact ten-word sequence, settles on ELECTROMATE, and keeps a stable accessible name', async () => {
    render(<Hero />);
    const wordmark = screen.getByRole('heading', { level: 1, name: 'ELECTROMATE' });
    expect(wordmark).toHaveTextContent('ELECTROMATE');
    expect(screen.getByText('We Make Life Happier.')).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2799);
    });
    expect(wordmark).toHaveTextContent('ELECTROMATE');

    for (const [index, word] of HERO_WORDS.entries()) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(index === 0 ? 1 : 280);
      });
      expect(wordmark).toHaveTextContent(word);
      expect(wordmark).toHaveAttribute('aria-label', 'ELECTROMATE');
    }

    expect(wordmark).toHaveTextContent('ELECTROMATE');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(459);
    });
    expect(wordmark).toHaveClass('glitching');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(wordmark).not.toHaveClass('glitching');
    expect(wordmark).toHaveTextContent('ELECTROMATE');
    expect(wordmark).toHaveAttribute('aria-label', 'ELECTROMATE');
  });

  it('repeats the shuffle after the resting hold', async () => {
    render(<Hero />);
    const wordmark = screen.getByRole('heading', { level: 1, name: 'ELECTROMATE' });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2800 + 9 * 280 + 460 + 2800 - 1);
    });
    expect(wordmark).toHaveTextContent('ELECTROMATE');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(wordmark).toHaveTextContent(HERO_WORDS[0] ?? '');
  });
});
