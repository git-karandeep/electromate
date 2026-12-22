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
  { id: 0, categoryId: 0, name: 'Servo Motor 750W', description: 'Precise voltage regulation protecting industrial equipment while improving efficiency and reducing energy costs.', price: 14420, availability: 'In stock', artKey: 'servo' },
  { id: 1, categoryId: 0, name: 'Servo Drive AC 400V', description: 'Automatic voltage correction ensures reliable equipment protection, stable performance, and reduced electricity consumption.', price: 5310, availability: 'In stock', artKey: 'servo' },
  { id: 2, categoryId: 1, name: 'Online UPS 600VA', description: 'Double-conversion backup that keeps sensitive devices clean and running. <br /><b>Specs:</b> Inbuilt AVR, voltage fluctuation protection, fast battery switching.', price: 1899, availability: 'In stock', artKey: 'ups' },
  { id: 3, categoryId: 1, name: 'Rack UPS 800VA', description: 'Reliable uninterrupted power backup with AVR protection and fast battery transfer. <br /><b>Specs:</b> Fast sensing circuits for transfer energy.', price: 2149, availability: 'Only 11 left', artKey: 'ups' },
  { id: 4, categoryId: 1, name: 'Rack UPS 1800VA', description: 'Rack-mount online UPS. <br /><b>Specs:</b> PWM technology ensures stable, regulated output voltage.', price: 2899, availability: 'Only 8 left', artKey: 'ups' },
  { id: 5, categoryId: 1, name: 'Rack UPS Battery Bundle', description: 'Rack-mount bundle UPS with hot-swappable batteries.', price: 3240, availability: 'In stock', artKey: 'ups' },
  { id: 6, categoryId: 2, name: 'CVT 1 kVA', description: 'Heavy-duty CVT stabilizers delivering consistent voltage, protection, and energy efficiency. <br /><b>Specs:</b> Ferro-resonant technology, overload protection - 1KVA.', price: 2199, availability: 'In stock', artKey: 'cvt' },
  { id: 7, categoryId: 2, name: 'CVT 300VA', description: 'Reliable constant voltage supply for labs and machinery. <br /><b>Specs:</b> power factor from 0.75 lag to 0.9% leadfrom 50 va to 5kva.', price: 1120, availability: 'In stock', artKey: 'cvt' },
  { id: 8, categoryId: 3, name: 'Voltage Stabilizer 500VA', description: 'Reliable voltage regulation from surges and dips. <br /><b>Specs:</b> multi-phase input, copper winding, spike protection, high-voltage cutoff.', price: 849, availability: 'In stock', artKey: 'stab' },
  { id: 9, categoryId: 3, name: 'Voltage Regulator 1 kVA', description: 'Reliable voltage stabilization for sensitive appliances. <br /><b>Specs:</b> Hermetic-grade copper winding transformer.', price: 1580, availability: 'In stock', artKey: 'stab' },
  { id: 10, categoryId: 3, name: 'Voltage Regulator 2 kVA', description: 'Servo-controlled regulator for shops, clinics and small plants. <br /><b>Specs:</b> High-voltage cutoff protection.', price: 2150, availability: 'Only 3 left', artKey: 'stab' },
  { id: 11, categoryId: 3, name: 'Voltage Regulator 700VA', description: 'Servo-controlled regulator for dedicated units. <br /><b>Specs:</b> Spike protection. Voltage rejection (Less than 2%).', price: 890, availability: 'Only 11 left', artKey: 'stab' },
  { id: 12, categoryId: 4, name: 'Deep-Cycle Battery B90', description: 'Sealed, maintenance-free batteries for reliable UPS and solar backup. <br /><b>Specs:</b> Sealed, leak-resistant, Deep-cycle / standby options.', price: 7350, availability: 'In stock', artKey: 'batt' },
  { id: 13, categoryId: 4, name: 'Tubular Battery B165', description: 'Long-lasting tubular batteries for reliable inverter. <br /><b>Specs:</b> Tubular lead-acid, sealed, maintenance-free.', price: 11200, availability: 'In stock', artKey: 'batt' },
  { id: 14, categoryId: 4, name: 'Tubular Battery B180', description: 'Long-lasting tubular batteries for higher performance. <br /><b>Specs:</b> Tubular lead-acid, sealed, maintenance-free.', price: 13500, availability: 'In stock', artKey: 'batt' },
  { id: 15, categoryId: 5, name: '800V DC Power Shelf', description: 'High-efficiency rack power for next-generation data center loads.', price: 150000, availability: 'Made to order', artKey: 'dc' },
] as const;

describe('authoritative catalogue data', () => {
  it('matches the exact six Appendix A categories in order', () => {
    expect(CATEGORIES).toHaveLength(6);
    expect(CATEGORIES).toEqual(expectedCategories);
  });

  it('matches all sixteen catalogue products exactly', () => {
    expect(PRODUCTS).toHaveLength(16);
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

  it('renders the 800V DC product with vector art only because its image is null', () => {
    const dcProducts = PRODUCTS.filter((product) => product.categoryId === 5);
    expect(dcProducts).toHaveLength(1);
    for (const product of dcProducts) {
      expect(product.image).toBeNull();
      expect(product.artKey).toBe('dc');
    }
  });

  it('keeps sequential products in ordered categories', () => {
    expect(PRODUCTS.map((product) => product.id)).toEqual(Array.from({ length: 16 }, (_, index) => index));
    expect(PRODUCTS.map((product) => product.categoryId)).toEqual([0, 0, 1, 1, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5]);
  });

  it('converts every authoritative INR display price to integer paise', () => {
    for (const product of PRODUCTS) {
      expect(productPricePaise(product)).toBe(product.price * 100);
      expect(Number.isInteger(productPricePaise(product))).toBe(true);
    }
  });
});
