import { describe, expect, it } from 'vitest';
import { customerSchema, emptyCustomer, orderRequestSchema } from '@electromate/shared';

const validCustomer = {
  name: 'Asha Example',
  email: 'ASHA@EXAMPLE.COM',
  phone: '+91 90000-00000',
  addressLine1: '1 Example Road',
  addressLine2: '',
  city: 'Bengaluru',
  state: 'Karnataka',
  postalCode: '560001',
  country: 'India',
};

describe('checkout validation', () => {
  it('accepts valid details, trims values, lowercases email, and normalizes phone', () => {
    const result = customerSchema.parse(validCustomer);
    expect(result.email).toBe('asha@example.com');
    expect(result.phone).toBe('+919000000000');
  });

  it('rejects invalid required customer fields', () => {
    expect(customerSchema.safeParse({ ...emptyCustomer, email: 'invalid' }).success).toBe(false);
  });

  it('enforces item count, quantity, and duplicate constraints', () => {
    const base = { customer: validCustomer, note: '', website: '' };
    expect(orderRequestSchema.safeParse({ ...base, items: [] }).success).toBe(false);
    expect(orderRequestSchema.safeParse({ ...base, items: [{ productId: 1, quantity: 100 }] }).success).toBe(false);
    expect(orderRequestSchema.safeParse({ ...base, items: [{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }] }).success).toBe(false);
    expect(orderRequestSchema.safeParse({ ...base, items: [{ productId: 1, quantity: 99 }] }).success).toBe(true);
  });

  it('limits notes to 500 characters', () => {
    const result = orderRequestSchema.safeParse({ customer: validCustomer, note: 'x'.repeat(501), website: '', items: [{ productId: 1, quantity: 1 }] });
    expect(result.success).toBe(false);
  });
});
