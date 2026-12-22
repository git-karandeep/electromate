import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { OrderResponse, OrderResponseItem } from '@electromate/shared';

const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface OrderRow {
  order_number: string;
  lookup_token_hash: string;
  idempotency_key: string;
  request_hash: string;
  status: OrderResponse['status'];
  currency: string;
  subtotal_paise: number;
  shipping_paise: number;
  tax_paise: number;
  total_paise: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  note: string | null;
  created_at: string;
}

export interface OrderItemRow {
  product_id: number;
  product_name: string;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
}

export interface OrderRecord {
  order: OrderRow;
  items: OrderItemRow[];
}

const requiredNumber = (row: Record<string, unknown>, field: string): number => {
  const value = row[field];
  if (typeof value !== 'number' || !Number.isFinite(value))
    throw new Error(`Order record field ${field} is not a number`);
  return value;
};

const requiredString = (row: Record<string, unknown>, field: string): string => {
  const value = row[field];
  if (typeof value !== 'string') throw new Error(`Order record field ${field} is not a string`);
  return value;
};

const nullableString = (row: Record<string, unknown>, field: string): string | null => {
  const value = row[field];
  if (value === null) return null;
  if (typeof value !== 'string') throw new Error(`Order record field ${field} is not a nullable string`);
  return value;
};

const orderStatus = (value: string): OrderResponse['status'] => {
  if (!['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(value)) {
    throw new Error('Stored order has an invalid status');
  }
  return value as OrderResponse['status'];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const toOrderRow = (row: Record<string, unknown>): OrderRow => ({
  order_number: requiredString(row, 'order_number'),
  lookup_token_hash: requiredString(row, 'lookup_token_hash'),
  idempotency_key: requiredString(row, 'idempotency_key'),
  request_hash: requiredString(row, 'request_hash'),
  status: orderStatus(requiredString(row, 'status')),
  currency: requiredString(row, 'currency'),
  subtotal_paise: requiredNumber(row, 'subtotal_paise'),
  shipping_paise: requiredNumber(row, 'shipping_paise'),
  tax_paise: requiredNumber(row, 'tax_paise'),
  total_paise: requiredNumber(row, 'total_paise'),
  customer_name: requiredString(row, 'customer_name'),
  customer_email: requiredString(row, 'customer_email'),
  customer_phone: requiredString(row, 'customer_phone'),
  address_line1: requiredString(row, 'address_line1'),
  address_line2: nullableString(row, 'address_line2'),
  city: requiredString(row, 'city'),
  state: requiredString(row, 'state'),
  postal_code: requiredString(row, 'postal_code'),
  country: requiredString(row, 'country'),
  note: nullableString(row, 'note'),
  created_at: requiredString(row, 'created_at'),
});

export const toOrderItemRow = (row: Record<string, unknown>): OrderItemRow => ({
  product_id: requiredNumber(row, 'product_id'),
  product_name: requiredString(row, 'product_name'),
  unit_price_paise: requiredNumber(row, 'unit_price_paise'),
  quantity: requiredNumber(row, 'quantity'),
  line_total_paise: requiredNumber(row, 'line_total_paise'),
});

export const parseOrderRecord = (value: unknown): OrderRecord => {
  if (!isRecord(value) || !isRecord(value.order) || !Array.isArray(value.items)) {
    throw new Error('Stored order has an invalid shape');
  }
  return {
    order: toOrderRow(value.order),
    items: value.items.map((item) => {
      if (!isRecord(item)) throw new Error('Stored order item has an invalid shape');
      return toOrderItemRow(item);
    }),
  };
};

export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

export const canonicalJson = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map((entry) => canonicalJson(entry)).join(',')}]`;
  if (value && typeof value === 'object') {
    const objectValue = value as Record<string, unknown>;
    return `{${Object.keys(objectValue)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(objectValue[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
};

export const generateLookupToken = (): string => randomBytes(32).toString('base64url');

export const generateOrderNumber = (now = new Date()): string => {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  let suffix = '';
  for (let index = 0; index < 5; index += 1) {
    suffix += ORDER_ALPHABET[randomInt(ORDER_ALPHABET.length)];
  }
  return `EM-${year}${month}${day}-${suffix}`;
};

export const serializeOrder = (order: OrderRow, items: OrderItemRow[], lookupToken?: string): OrderResponse => ({
  orderNumber: order.order_number,
  ...(lookupToken ? { lookupToken } : {}),
  status: order.status,
  currency: order.currency,
  items: items.map<OrderResponseItem>((item) => ({
    productId: item.product_id,
    name: item.product_name,
    unitPricePaise: item.unit_price_paise,
    quantity: item.quantity,
    lineTotalPaise: item.line_total_paise,
  })),
  subtotalPaise: order.subtotal_paise,
  shippingPaise: order.shipping_paise,
  taxPaise: order.tax_paise,
  totalPaise: order.total_paise,
  createdAt: order.created_at,
});
