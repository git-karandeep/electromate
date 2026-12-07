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

const servoDescription = 'Precise closed-loop motion control with a high-resolution encoder.';
const driveDescription = 'Compact drive with fast response for industrial automation.';
const upsDescription = 'Double-conversion backup that keeps sensitive devices clean and running.';
const rackUpsDescription = 'Rack-mount online UPS with hot-swappable batteries.';
const cvtDescription = 'Ferroresonant transformer that holds output steady through voltage swings.';
const cvtHeavyDescription = 'Heavy-duty constant voltage supply for labs and machinery.';
const stabDescription = 'Automatic regulation protects home appliances from surges and dips.';
const regulatorDescription = 'Servo-controlled regulator for shops, clinics and small plants.';
const battDescription = 'Sealed maintenance-free battery for UPS and solar storage.';
const lithiumDescription = 'Long-life lithium pack with built-in battery management.';

const expectedProducts = [
  { id: 0, categoryId: 0, name: 'Servo Motor 750W', description: servoDescription, price: 14420, availability: 'In stock', artKey: 'servo' },
  { id: 1, categoryId: 0, name: 'Servo Drive AC 400V', description: driveDescription, price: 5310, availability: 'In stock', artKey: 'servo' },
  { id: 2, categoryId: 1, name: 'Online UPS 600VA', description: upsDescription, price: 789, availability: 'In stock', artKey: 'ups' },
  { id: 3, categoryId: 1, name: 'Rack UPS 800VA', description: rackUpsDescription, price: 1249, availability: 'Only 5 left', artKey: 'ups' },
  { id: 4, categoryId: 1, name: 'Rack UPS 1800VA', description: rackUpsDescription, price: 1749, availability: 'Only 5 left', artKey: 'ups' },
  { id: 5, categoryId: 1, name: 'Rack UPS Battery Bundle', description: rackUpsDescription, price: 5749, availability: 'Only 5 left', artKey: 'ups' },
  { id: 6, categoryId: 2, name: 'CVT 1 kVA', description: cvtDescription, price: 2199, availability: 'In stock', artKey: 'cvt' },
  { id: 7, categoryId: 2, name: 'CVT 300VA', description: cvtHeavyDescription, price: 460, availability: 'In stock', artKey: 'cvt' },
  { id: 8, categoryId: 3, name: 'Voltage Stabilizer 500VA', description: stabDescription, price: 549, availability: 'In stock', artKey: 'stab' },
  { id: 9, categoryId: 3, name: 'Voltage Regulator 1 kVA', description: regulatorDescription, price: 820, availability: 'Only 3 left', artKey: 'stab' },
  { id: 10, categoryId: 3, name: 'Voltage Regulator 2 kVA', description: regulatorDescription, price: 820, availability: 'Only 3 left', artKey: 'stab' },
  { id: 11, categoryId: 3, name: 'Voltage Regulator 700VA', description: regulatorDescription, price: 890, availability: 'Only 3 left', artKey: 'stab' },
  { id: 12, categoryId: 4, name: 'Deep-Cycle Battery B90', description: battDescription, price: 1169, availability: 'In stock', artKey: 'batt' },
  { id: 13, categoryId: 4, name: 'Tubular Battery B165', description: lithiumDescription, price: 890, availability: 'In stock', artKey: 'batt' },
  { id: 14, categoryId: 4, name: 'Tubular Battery B180', description: lithiumDescription, price: 890, availability: 'In stock', artKey: 'batt' },
  { id: 15, categoryId: 5, name: '800V DC Power Shelf', description: 'High-efficiency rack power for next-generation data center loads.', price: 150000, availability: 'Made to order', artKey: 'dc' },
  { id: 16, categoryId: 5, name: '800V DC Distribution Cabinet', description: 'Safe, scalable DC distribution for AI and cloud facilities.', price: 150000, availability: 'Made to order', artKey: 'dc' },
] as const;

describe('authoritative catalogue data', () => {
  it('matches the exact six Appendix A categories in order', () => {
    expect(CATEGORIES).toHaveLength(6);
    expect(CATEGORIES).toEqual(expectedCategories);
  });

  it('matches all seventeen catalogue products exactly', () => {
    expect(PRODUCTS).toHaveLength(17);
    expect(PRODUCTS).toMatchObject(expectedProducts);
  });

  it('provides local responsive image sources for every imaged product', () => {
    for (const product of PRODUCTS) {
      if (!product.image) continue;
      expect(product.image.src).toMatch(/^\/assets\/images\/products\/.+_512\.jpg$/);
      expect(product.image.srcSet).toContain('_256.jpg 256w');
      expect(product.image.srcSet).toContain('_512.jpg 512w');
      expect(product.image.sizes).toContain('max-width: 640px');
      expect(product.image.width).toBe(512);
      expect(product.image.height).toBe(512);
      expect(product.image.alt).toBe(product.name);
    }
  });

  it('renders the 800V DC products with vector art only because their image is null', () => {
    const dcProducts = PRODUCTS.filter((product) => product.categoryId === 5);
    expect(dcProducts).toHaveLength(2);
    for (const product of dcProducts) {
      expect(product.image).toBeNull();
      expect(product.artKey).toBe('dc');
    }
  });

  it('keeps sequential products in ordered categories', () => {
    expect(PRODUCTS.map((product) => product.id)).toEqual(Array.from({ length: 17 }, (_, index) => index));
    expect(PRODUCTS.map((product) => product.categoryId)).toEqual([0, 0, 1, 1, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5]);
  });

  it('converts every authoritative INR display price to integer paise', () => {
    for (const product of PRODUCTS) {
      expect(productPricePaise(product)).toBe(product.price * 100);
      expect(Number.isInteger(productPricePaise(product))).toBe(true);
    }
  });
});
