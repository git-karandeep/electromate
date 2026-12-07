import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { OrderResponse, OrderResponseItem } from '@electromate/shared';

const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface OrderRow {
  id: number;
  order_number: string;
  lookup_token_hash: string;
  idempotency_key: string | null;
  request_hash: string | null;
  status: OrderResponse['status'];
  currency: string;
  subtotal_paise: number;
  shipping_paise: number;
  tax_paise: number;
  total_paise: number;
  created_at: string;
}

export interface OrderItemRow {
  product_id: number;
  product_name: string;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
}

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

export const serializeOrder = (
  order: OrderRow,
  items: OrderItemRow[],
  lookupToken?: string,
): OrderResponse => ({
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
