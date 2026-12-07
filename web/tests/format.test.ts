import { describe, expect, it } from 'vitest';
import { formatPaise, formatRupees } from '../src/lib/format';

describe('currency formatting', () => {
  it('formats integer paise as INR with en-US grouping', () => {
    expect(formatPaise(123400)).toBe('₹1,234.00');
  });

  it('converts catalogue rupees consistently', () => {
    expect(formatRupees(12900)).toBe('₹12,900.00');
  });
});
