import { describe, expect, it } from 'vitest';
import { activeCategoryForPage, firstPageForCategory, pageLabel, progressPercent } from '../src/lib/pageLabel';

describe('page labels', () => {
  it('labels cover and back cover', () => {
    expect(pageLabel(0, 18)).toBe('Cover');
    expect(pageLabel(17, 18)).toBe('Back cover');
  });

  it('labels spreads and final single product page', () => {
    expect(pageLabel(1, 18)).toBe('Pages 2–3');
    expect(pageLabel(11, 18)).toBe('Pages 12–13');
    expect(pageLabel(16, 18)).toBe('Page 17');
  });

  it('computes progress and active category across uneven product distribution', () => {
    expect(progressPercent(0, 18)).toBeCloseTo(100 / 18);
    expect(Array.from({ length: 16 }, (_, offset) => activeCategoryForPage(offset + 1, 18))).toEqual([
      0, 0, 1, 1, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5,
    ]);
    expect(activeCategoryForPage(0, 18)).toBeNull();
    expect(activeCategoryForPage(17, 18)).toBeNull();
  });

  it('maps every category jump to its first product page despite uneven category sizes', () => {
    expect([0, 1, 2, 3, 4, 5].map((categoryIndex) => firstPageForCategory(categoryIndex))).toEqual([1, 3, 7, 9, 13, 16]);
  });
});
