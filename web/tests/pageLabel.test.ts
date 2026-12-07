import { describe, expect, it } from 'vitest';
import { activeCategoryForPage, pageLabel, progressPercent } from '../src/lib/pageLabel';

describe('page labels', () => {
  it('labels cover and back cover', () => {
    expect(pageLabel(0, 19)).toBe('Cover');
    expect(pageLabel(18, 19)).toBe('Back cover');
  });

  it('labels spreads and final single product page', () => {
    expect(pageLabel(1, 19)).toBe('Pages 2–3');
    expect(pageLabel(11, 19)).toBe('Pages 12–13');
    expect(pageLabel(17, 19)).toBe('Page 18');
  });

  it('computes progress and active category', () => {
    expect(progressPercent(0, 19)).toBeCloseTo(100 / 19);
    expect(activeCategoryForPage(1, 19)).toBe(0);
    expect(activeCategoryForPage(3, 19)).toBe(1);
    expect(activeCategoryForPage(7, 19)).toBe(2);
    expect(activeCategoryForPage(9, 19)).toBe(3);
    expect(activeCategoryForPage(13, 19)).toBe(4);
    expect(activeCategoryForPage(16, 19)).toBe(5);
    expect(activeCategoryForPage(17, 19)).toBe(5);
    expect(activeCategoryForPage(0, 19)).toBeNull();
    expect(activeCategoryForPage(18, 19)).toBeNull();
  });
});
