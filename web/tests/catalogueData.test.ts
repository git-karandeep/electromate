import { describe, expect, it } from 'vitest';
import { CATEGORIES, PRODUCTS, productPricePaise } from '@electromate/shared';

const expectedCategories = [
  { id: 0, name: 'Servo Products' },
  { id: 1, name: 'Uninterruptible Power Supply (UPS)' },
  { id: 2, name: 'Constant Voltage Transformer (CVT)' },
  { id: 3, name: 'Voltage Stabilizer (Voltage Regulator)' },
  { id: 4, name: 'Batteries' },
  { id: 5, name: 'Data Center Power Solution (800V DC)' },
] as const;

const expectedProducts = [
  {
    id: 0,
    categoryId: 0,
    name: 'Servo Motor 750W',
    description: 'Precise closed-loop motion control with a high-resolution encoder.',
    price: 420,
    availability: 'In stock',
    artKey: 'servo',
  },
  {
    id: 1,
    categoryId: 0,
    name: 'Servo Drive AC 400V',
    description: 'Compact drive with fast response for industrial automation.',
    price: 310,
    availability: 'In stock',
    artKey: 'servo',
  },
  {
    id: 2,
    categoryId: 1,
    name: 'Online UPS 1 kVA',
    description: 'Double-conversion backup that keeps sensitive devices clean and running.',
    price: 289,
    availability: 'In stock',
    artKey: 'ups',
  },
  {
    id: 3,
    categoryId: 1,
    name: 'Rack UPS 3 kVA',
    description: 'Rack-mount online UPS with hot-swappable batteries.',
    price: 749,
    availability: 'Only 5 left',
    artKey: 'ups',
  },
  {
    id: 4,
    categoryId: 2,
    name: 'CVT 1 kVA',
    description: 'Ferroresonant transformer that holds output steady through voltage swings.',
    price: 199,
    availability: 'In stock',
    artKey: 'cvt',
  },
  {
    id: 5,
    categoryId: 2,
    name: 'CVT 5 kVA',
    description: 'Heavy-duty constant voltage supply for labs and machinery.',
    price: 460,
    availability: 'In stock',
    artKey: 'cvt',
  },
  {
    id: 6,
    categoryId: 3,
    name: 'Voltage Stabilizer 2 kVA',
    description: 'Automatic regulation protects home appliances from surges and dips.',
    price: 149,
    availability: 'In stock',
    artKey: 'stab',
  },
  {
    id: 7,
    categoryId: 3,
    name: 'Voltage Regulator 10 kVA',
    description: 'Servo-controlled regulator for shops, clinics and small plants.',
    price: 520,
    availability: 'Only 3 left',
    artKey: 'stab',
  },
  {
    id: 8,
    categoryId: 4,
    name: 'Deep-Cycle Battery 12V 100Ah',
    description: 'Sealed maintenance-free battery for UPS and solar storage.',
    price: 169,
    availability: 'In stock',
    artKey: 'batt',
  },
  {
    id: 9,
    categoryId: 4,
    name: 'LiFePO4 Battery 48V',
    description: 'Long-life lithium pack with built-in battery management.',
    price: 890,
    availability: 'In stock',
    artKey: 'batt',
  },
  {
    id: 10,
    categoryId: 5,
    name: '800V DC Power Shelf',
    description: 'High-efficiency rack power for next-generation data center loads.',
    price: 12900,
    availability: 'Made to order',
    artKey: 'dc',
  },
  {
    id: 11,
    categoryId: 5,
    name: '800V DC Distribution Cabinet',
    description: 'Safe, scalable DC distribution for AI and cloud facilities.',
    price: 18500,
    availability: 'Made to order',
    artKey: 'dc',
  },
] as const;

describe('authoritative catalogue data', () => {
  it('matches the exact six Appendix A categories in order', () => {
    expect(CATEGORIES).toHaveLength(6);
    expect(CATEGORIES).toEqual(expectedCategories);
  });

  it('matches all twelve Appendix A products exactly', () => {
    expect(PRODUCTS).toHaveLength(12);
    expect(PRODUCTS).toEqual(expectedProducts);
  });

  it('keeps two sequential products in every ordered category', () => {
    expect(PRODUCTS.map((product) => product.id)).toEqual(Array.from({ length: 12 }, (_, index) => index));
    expect(PRODUCTS.map((product) => product.categoryId)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });

  it('converts every authoritative INR display price to integer paise', () => {
    for (const product of PRODUCTS) {
      expect(productPricePaise(product)).toBe(product.price * 100);
      expect(Number.isInteger(productPricePaise(product))).toBe(true);
    }
  });
});
