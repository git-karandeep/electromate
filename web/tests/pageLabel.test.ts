import { describe, expect, it } from 'vitest';
import { activeCategoryForPage, pageLabel, progressPercent } from '../src/lib/pageLabel';

describe('page labels', () => {
  it('labels cover and back cover', () => {
    expect(pageLabel(0, 14)).toBe('Cover');
    expect(pageLabel(13, 14)).toBe('Back cover');
  });

  it('labels spreads and final single product page', () => {
    expect(pageLabel(1, 14)).toBe('Pages 2–3');
    expect(pageLabel(11, 14)).toBe('Pages 12–13');
    expect(pageLabel(12, 14)).toBe('Page 13');
  });

  it('computes progress and active category', () => {
    expect(progressPercent(0, 14)).toBeCloseTo(100 / 14);
    expect(activeCategoryForPage(1, 14)).toBe(0);
    expect(activeCategoryForPage(12, 14)).toBe(5);
    expect(activeCategoryForPage(0, 14)).toBeNull();
    expect(activeCategoryForPage(13, 14)).toBeNull();
  });
});
