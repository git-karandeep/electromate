export interface Category {
  id: number;
  name: string;
}

export const CATEGORIES: readonly Category[] = [
  { id: 0, name: 'Servo Products' },
  { id: 1, name: 'Uninterruptible Power Supply (UPS)' },
  { id: 2, name: 'Constant Voltage Transformer (CVT)' },
  { id: 3, name: 'Voltage Stabilizer (Voltage Regulator)' },
  { id: 4, name: 'Batteries' },
  { id: 5, name: 'Data Center Power Solution (800V DC)' },
] as const;
