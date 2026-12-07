import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlitchWord } from '../src/components/Hero/GlitchWord';

const mockMotionPreference = (matches: boolean) => {
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }) as MediaQueryList);
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GlitchWord', () => {
  it('renders the single static h1 wordmark for reduced motion', () => {
    mockMotionPreference(true);
    render(<GlitchWord />);
    expect(screen.getByRole('heading', { level: 1, name: 'ELECTROMATE' })).toHaveTextContent('ELECTROMATE');
  });

  it('starts with the resting wordmark for normal motion', () => {
    mockMotionPreference(false);
    render(<GlitchWord />);
    expect(screen.getByRole('heading', { level: 1, name: 'ELECTROMATE' })).toHaveTextContent('ELECTROMATE');
  });
});
