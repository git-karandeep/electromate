import { z } from 'zod';

const trimmedString = (min: number, max: number, message: string) =>
  z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().min(min, message).max(max, message));

export const phoneSchema = z
  .string()
  .transform((value) => value.trim())
  .refine((value) => /^\+?[0-9][0-9\s\-()]*$/.test(value), 'Enter a valid phone number')
  .transform((value) => {
    const hasPlus = value.startsWith('+');
    const digits = value.replace(/[\s\-()+]/g, '');
    return `${hasPlus ? '+' : ''}${digits}`;
  })
  .pipe(z.string().regex(/^\+?\d{7,15}$/, 'Enter a valid phone number'));

export const customerSchema = z.object({
  name: trimmedString(2, 100, 'Enter a name between 2 and 100 characters'),
  email: z
    .string()
    .transform((value) => value.trim().toLowerCase())
    .pipe(z.string().email('Enter a valid email address').max(254, 'Enter a valid email address')),
  phone: phoneSchema,
  addressLine1: trimmedString(3, 120, 'Enter an address between 3 and 120 characters'),
  addressLine2: z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().max(120, 'Address line 2 must be 120 characters or fewer')),
  city: trimmedString(2, 80, 'Enter a city between 2 and 80 characters'),
  state: trimmedString(2, 80, 'Enter a state or region between 2 and 80 characters'),
  postalCode: z
    .string()
    .transform((value) => value.trim())
    .pipe(
      z
        .string()
        .min(3, 'Enter a valid postal code')
        .max(10, 'Enter a valid postal code')
        .regex(/^[A-Za-z0-9\s-]+$/, 'Enter a valid postal code'),
    ),
  country: trimmedString(2, 80, 'Enter a country between 2 and 80 characters'),
});

export const orderRequestSchema = z
  .object({
    customer: customerSchema,
    note: z
      .string()
      .transform((value) => value.trim())
      .pipe(z.string().max(500, 'Order note must be 500 characters or fewer')),
    items: z
      .array(
        z.object({
          productId: z.number().int().nonnegative(),
          quantity: z.number().int().min(1).max(99),
        }),
      )
      .min(1)
      .max(20)
      .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, {
        message: 'Duplicate product identifiers are not allowed',
        path: ['items'],
      }),
    website: z.string(),
  })
;

export type ParsedOrderRequest = z.output<typeof orderRequestSchema>;

export const emptyCustomer = {
  name: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};
