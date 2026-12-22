export type ArtKey = 'servo' | 'ups' | 'cvt' | 'stab' | 'batt' | 'dc';

export interface ProductImage {
  /** Default image URL used when the browser does not support srcSet selection. */
  src: string;
  /** Width-responsive image candidates for mobile and desktop rendering. */
  srcSet: string;
  /** Rendered-width hint used by the browser to select a srcSet candidate. */
  sizes: string;
  width: number;
  height: number;
  alt: string;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  /** Display-level INR amount. Persistence uses integer paise derived from this value. */
  price: number;
  availability: string;
  /** Vector-art key used for server persistence and as the fallback render when image is null. */
  artKey: ArtKey;
  /** Primary render. When null, UI falls back to the artKey vector art. */
  image: ProductImage | null;
}

const responsiveProductImage = (categoryDirectory: string, sku: string, alt: string): ProductImage => {
  const basePath = `/assets/images/products/${categoryDirectory}/${sku}`;
  return {
    src: `${basePath}_512.jpg`,
    srcSet: `${basePath}_256.jpg 256w, ${basePath}_512.jpg 512w`,
    sizes: '(max-width: 640px) 72vw, (max-width: 1024px) 34vw, 260px',
    width: 512,
    height: 512,
    alt,
  };
};

export const PRODUCTS: readonly Product[] = [
  {
    id: 0,
    categoryId: 0,
    name: 'Servo Motor 750W',
    description: 'Precise voltage regulation protecting industrial equipment while improving efficiency and reducing energy costs.',
    price: 14420,
    availability: 'In stock',
    artKey: 'servo',
    image: responsiveProductImage('SERVO', 'EM-3PSRV', 'Servo Motor 750W'),
  },
  {
    id: 1,
    categoryId: 0,
    name: 'Servo Drive AC 400V',
    description: 'Automatic voltage correction ensures reliable equipment protection, stable performance, and reduced electricity consumption.',
    price: 5310,
    availability: 'In stock',
    artKey: 'servo',
    image: responsiveProductImage('SERVO', 'EM-SRV5K', 'Servo Drive AC 400V'),
  },
  {
    id: 2,
    categoryId: 1,
    name: 'Online UPS 600VA',
    description: 'Double-conversion backup that keeps sensitive devices clean and running. <br /><b>Specs:</b> Inbuilt AVR, voltage fluctuation protection, fast battery switching.',
    price: 1899,
    availability: 'In stock',
    artKey: 'ups',
    image: responsiveProductImage('UPS', 'EM-I600', 'Online UPS 600VA'),
  },
  {
    id: 3,
    categoryId: 1,
    name: 'Rack UPS 800VA',
    description: 'Reliable uninterrupted power backup with AVR protection and fast battery transfer. <br /><b>Specs:</b> Fast sensing circuits for transfer energy.',
    price: 2149,
    availability: 'Only 11 left',
    artKey: 'ups',
    image: responsiveProductImage('UPS', 'EM-I800', 'Rack UPS 800VA'),
  },
  {
    id: 4,
    categoryId: 1,
    name: 'Rack UPS 1800VA',
    description: 'Rack-mount online UPS. <br /><b>Specs:</b> PWM technology ensures stable, regulated output voltage.',
    price: 2899,
    availability: 'Only 8 left',
    artKey: 'ups',
    image: responsiveProductImage('UPS', 'EM-IB800', 'Rack UPS 1800VA'),
  },
  {
    id: 5,
    categoryId: 1,
    name: 'Rack UPS Battery Bundle',
    description: 'Rack-mount bundle UPS with hot-swappable batteries.',
    price: 3240,
    availability: 'In stock',
    artKey: 'ups',
    image: responsiveProductImage('UPS', 'EM_BUNDLE', 'Rack UPS Battery Bundle'),
  },
  {
    id: 6,
    categoryId: 2,
    name: 'CVT 1 kVA',
    description: 'Heavy-duty CVT stabilizers delivering consistent voltage, protection, and energy efficiency. <br /><b>Specs:</b> Ferro-resonant technology, overload protection - 1KVA.',
    price: 2199,
    availability: 'In stock',
    artKey: 'cvt',
    image: responsiveProductImage('CVT', 'EM-CV500', 'CVT 1 kVA'),
  },
  {
    id: 7,
    categoryId: 2,
    name: 'CVT 300VA',
    description: 'Reliable constant voltage supply for labs and machinery. <br /><b>Specs:</b> power factor from 0.75 lag to 0.9% leadfrom 50 va to 5kva.',
    price: 1120,
    availability: 'In stock',
    artKey: 'cvt',
    image: responsiveProductImage('CVT', 'EM-3CH', 'CVT 300VA'),
  },
  {
    id: 8,
    categoryId: 3,
    name: 'Voltage Stabilizer 500VA',
    description: 'Reliable voltage regulation from surges and dips. <br /><b>Specs:</b> multi-phase input, copper winding, spike protection, high-voltage cutoff.',
    price: 849,
    availability: 'In stock',
    artKey: 'stab',
    image: responsiveProductImage('STAB', 'EM-SL05', 'Voltage Stabilizer 500VA'),
  },
  {
    id: 9,
    categoryId: 3,
    name: 'Voltage Regulator 1 kVA',
    description: 'Reliable voltage stabilization for sensitive appliances. <br /><b>Specs:</b> Hermetic-grade copper winding transformer.',
    price: 1580,
    availability: 'In stock',
    artKey: 'stab',
    image: responsiveProductImage('STAB', 'EM-S4AL', 'Voltage Regulator 1 kVA'),
  },
  {
    id: 10,
    categoryId: 3,
    name: 'Voltage Regulator 2 kVA',
    description: 'Servo-controlled regulator for shops, clinics and small plants. <br /><b>Specs:</b> High-voltage cutoff protection.',
    price: 2150,
    availability: 'Only 3 left',
    artKey: 'stab',
    image: responsiveProductImage('STAB', 'EM-S4AC-S5SP', 'Voltage Regulator 2 kVA'),
  },
  {
    id: 11,
    categoryId: 3,
    name: 'Voltage Regulator 700VA',
    description: 'Servo-controlled regulator for dedicated units. <br /><b>Specs:</b> Spike protection. Voltage rejection (Less than 2%).',
    price: 890,
    availability: 'Only 11 left',
    artKey: 'stab',
    image: responsiveProductImage('STAB', 'EM-SL1-SL2', 'Voltage Regulator 700VA'),
  },
  {
    id: 12,
    categoryId: 4,
    name: 'Deep-Cycle Battery B90',
    description: 'Sealed, maintenance-free batteries for reliable UPS and solar backup. <br /><b>Specs:</b> Sealed, leak-resistant, Deep-cycle / standby options.',
    price: 7350,
    availability: 'In stock',
    artKey: 'batt',
    image: responsiveProductImage('BATT', 'EM-B90', 'Deep-Cycle Battery B90'),
  },
  {
    id: 13,
    categoryId: 4,
    name: 'Tubular Battery B165',
    description: 'Long-lasting tubular batteries for reliable inverter. <br /><b>Specs:</b> Tubular lead-acid, sealed, maintenance-free.',
    price: 11200,
    availability: 'In stock',
    artKey: 'batt',
    image: responsiveProductImage('BATT', 'EM-BT165', 'Tubular Battery B165'),
  },
  {
    id: 14,
    categoryId: 4,
    name: 'Tubular Battery B180',
    description: 'Long-lasting tubular batteries for higher performance. <br /><b>Specs:</b> Tubular lead-acid, sealed, maintenance-free.',
    price: 13500,
    availability: 'In stock',
    artKey: 'batt',
    image: responsiveProductImage('BATT', 'EM-BT180', 'Tubular Battery B180'),
  },
  {
    id: 15,
    categoryId: 5,
    name: '800V DC Power Shelf',
    description: 'High-efficiency rack power for next-generation data center loads.',
    price: 150000,
    availability: 'Made to order',
    artKey: 'dc',
    image: null,
  },
] as const;

export const productPricePaise = (product: Pick<Product, 'price'>): number => Math.round(product.price * 100);

export const findProduct = (id: number): Product | undefined => PRODUCTS.find((product) => product.id === id);
