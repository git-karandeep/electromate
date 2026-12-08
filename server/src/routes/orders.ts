import { Router } from 'express';
import { orderRequestSchema, PRODUCTS, productPricePaise, type OrderResponse } from '@electromate/shared';
import type { ServerConfig } from '../config.js';
import type { ElectromateDatabase } from '../db.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import {
  canonicalJson,
  generateLookupToken,
  generateOrderNumber,
  serializeOrder,
  sha256,
  toOrderItemRow,
  toOrderRow,
  type OrderRow,
} from '../lib/orderUtils.js';

interface ProductRow {
  id: number;
  name: string;
  price_paise: number;
}

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error)).toLowerCase();

const isUniqueOrderNumberError = (error: unknown): boolean => {
  const message = errorMessage(error);
  return message.includes('unique') && message.includes('orders.order_number');
};

const validationFields = (issues: Array<{ path: ReadonlyArray<PropertyKey>; message: string }>) => {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'body';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
};

const requiredNumber = (row: Record<string, unknown>, field: string): number => {
  const value = row[field];
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Database row field ${field} is not a number`);
  return value;
};

const requiredString = (row: Record<string, unknown>, field: string): string => {
  const value = row[field];
  if (typeof value !== 'string') throw new Error(`Database row field ${field} is not a string`);
  return value;
};

const toProductRow = (row: Record<string, unknown>): ProductRow => ({
  id: requiredNumber(row, 'id'),
  name: requiredString(row, 'name'),
  price_paise: requiredNumber(row, 'price_paise'),
});

export const createOrdersRouter = (db: ElectromateDatabase, config: ServerConfig): Router => {
  const router = Router();

  router.post('/orders', asyncHandler(async (req, res) => {
    const idempotencyKey = req.header('Idempotency-Key') || '';
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
      res.status(400).json({ error: 'validation_error', fields: { 'headers.Idempotency-Key': 'A UUID Idempotency-Key is required' } });
      return;
    }

    const rawWebsite = typeof req.body === 'object' && req.body !== null ? String((req.body as { website?: unknown }).website ?? '') : '';
    if (rawWebsite.length > 0) {
      const fakeProduct = PRODUCTS[0];
      const unit = fakeProduct ? productPricePaise(fakeProduct) : 0;
      const token = generateLookupToken();
      res.status(201).json({
        orderNumber: generateOrderNumber(),
        lookupToken: token,
        status: 'placed',
        currency: config.currency,
        items: fakeProduct
          ? [{ productId: fakeProduct.id, name: fakeProduct.name, unitPricePaise: unit, quantity: 1, lineTotalPaise: unit }]
          : [],
        subtotalPaise: unit,
        shippingPaise: 0,
        taxPaise: 0,
        totalPaise: unit,
        createdAt: new Date().toISOString(),
      } satisfies OrderResponse);
      return;
    }

    const parsed = orderRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'validation_error', fields: validationFields(parsed.error.issues) });
      return;
    }
    const orderRequest = parsed.data;
    const requestHash = sha256(canonicalJson(orderRequest));
    const productIds = orderRequest.items.map((item) => item.productId);
    const idPlaceholders = productIds.map(() => '?').join(', ');

    const lookupResults = await db.batch([
      {
        sql: `SELECT id, name, price_paise FROM products WHERE id IN (${idPlaceholders})`,
        args: productIds,
      },
      {
        sql: 'SELECT * FROM orders WHERE idempotency_key = ?',
        args: [idempotencyKey],
      },
      {
        sql: `
          SELECT order_items.*
          FROM order_items
          INNER JOIN orders ON orders.id = order_items.order_id
          WHERE orders.idempotency_key = ?
        `,
        args: [idempotencyKey],
      },
    ], 'read');
    const productResults = lookupResults[0];
    const existingOrderResults = lookupResults[1];
    const existingItemResults = lookupResults[2];
    if (!productResults || !existingOrderResults || !existingItemResults) throw new Error('Order lookup batch returned an incomplete result');

    const productsById = new Map(productResults.rows.map((row) => {
      const product = toProductRow(row);
      return [product.id, product] as const;
    }));
    const lines = orderRequest.items.map((item) => {
      if (!PRODUCTS.some((currentProduct) => currentProduct.id === item.productId)) {
        return { unknownProductId: item.productId } as const;
      }
      const product = productsById.get(item.productId);
      if (!product) return { unknownProductId: item.productId } as const;
      const lineTotalPaise = product.price_paise * item.quantity;
      return { product, quantity: item.quantity, lineTotalPaise } as const;
    });
    const unknown = lines.find((line) => 'unknownProductId' in line);
    if (unknown && 'unknownProductId' in unknown) {
      res.status(422).json({ error: 'unknown_product', productId: unknown.unknownProductId });
      return;
    }
    const validLines = lines as Array<{ product: ProductRow; quantity: number; lineTotalPaise: number }>;

    const respondWithExistingOrder = async (order: OrderRow): Promise<void> => {
      if (order.request_hash !== requestHash) {
        res.status(409).json({ error: 'idempotency_conflict' });
        return;
      }
      const itemResult = await db.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      res.status(200).json(serializeOrder(order, itemResult.rows.map(toOrderItemRow)));
    };

    const existingRow = existingOrderResults.rows[0];
    if (existingRow) {
      const existing = toOrderRow(existingRow);
      if (existing.request_hash !== requestHash) {
        res.status(409).json({ error: 'idempotency_conflict' });
        return;
      }
      res.status(200).json(serializeOrder(existing, existingItemResults.rows.map(toOrderItemRow)));
      return;
    }

    const subtotalPaise = validLines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
    const shippingPaise = Math.round(subtotalPaise * config.shippingRate);
    const taxPaise = Math.round(subtotalPaise * config.taxRate);
    const totalPaise = subtotalPaise + shippingPaise + taxPaise;
    const lookupToken = generateLookupToken();
    const lookupTokenHash = sha256(lookupToken);

    let created: OrderRow | undefined;
    let createdItems: ReturnType<typeof toOrderItemRow>[] = [];
    for (let attempt = 0; attempt < 5 && !created; attempt += 1) {
      const orderNumber = generateOrderNumber();
      try {
        const insertStatements = [
          {
            sql: `
              INSERT INTO orders (
                order_number, lookup_token_hash, idempotency_key, request_hash, status, currency,
                subtotal_paise, shipping_paise, tax_paise, total_paise,
                customer_name, customer_email, customer_phone, address_line1, address_line2,
                city, state, postal_code, country, note
              ) VALUES (?, ?, ?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            args: [
              orderNumber,
              lookupTokenHash,
              idempotencyKey,
              requestHash,
              config.currency,
              subtotalPaise,
              shippingPaise,
              taxPaise,
              totalPaise,
              orderRequest.customer.name,
              orderRequest.customer.email,
              orderRequest.customer.phone,
              orderRequest.customer.addressLine1,
              orderRequest.customer.addressLine2,
              orderRequest.customer.city,
              orderRequest.customer.state,
              orderRequest.customer.postalCode,
              orderRequest.customer.country,
              orderRequest.note,
            ],
          },
          ...validLines.map((line) => ({
            sql: `
              INSERT INTO order_items (order_id, product_id, product_name, unit_price_paise, quantity, line_total_paise)
              VALUES ((SELECT id FROM orders WHERE order_number = ?), ?, ?, ?, ?, ?)
            `,
            args: [orderNumber, line.product.id, line.product.name, line.product.price_paise, line.quantity, line.lineTotalPaise],
          })),
          {
            sql: 'SELECT * FROM orders WHERE order_number = ?',
            args: [orderNumber],
          },
          {
            sql: 'SELECT * FROM order_items WHERE order_id = (SELECT id FROM orders WHERE order_number = ?)',
            args: [orderNumber],
          },
        ];
        const results = await db.batch(insertStatements, 'write');
        const createdRow = results.at(-2)?.rows[0];
        if (!createdRow) throw new Error('Inserted order could not be read back');
        created = toOrderRow(createdRow);
        createdItems = (results.at(-1)?.rows ?? []).map(toOrderItemRow);
      } catch (error) {
        const concurrentResult = await db.execute('SELECT * FROM orders WHERE idempotency_key = ?', [idempotencyKey]);
        const concurrentRow = concurrentResult.rows[0];
        if (concurrentRow) {
          await respondWithExistingOrder(toOrderRow(concurrentRow));
          return;
        }
        if (!isUniqueOrderNumberError(error) || attempt === 4) throw error;
      }
    }

    if (!created) throw new Error('Unable to allocate order number');
    console.info(`Order placed: ${created.order_number}`);
    res.status(201).json(serializeOrder(created, createdItems, lookupToken));
  }));

  router.get('/orders/:orderNumber', asyncHandler(async (req, res) => {
    const token = req.header('X-Order-Token') || '';
    const orderNumber = req.params.orderNumber ?? '';
    const results = await db.batch([
      {
        sql: 'SELECT * FROM orders WHERE order_number = ?',
        args: [orderNumber],
      },
      {
        sql: `
          SELECT order_items.*
          FROM order_items
          INNER JOIN orders ON orders.id = order_items.order_id
          WHERE orders.order_number = ?
        `,
        args: [orderNumber],
      },
    ], 'read');
    const orderResult = results[0];
    const itemResult = results[1];
    if (!orderResult || !itemResult) throw new Error('Order detail batch returned an incomplete result');
    const orderRow = orderResult.rows[0];
    const order = orderRow ? toOrderRow(orderRow) : undefined;
    if (!order || sha256(token) !== order.lookup_token_hash) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    res.status(200).json(serializeOrder(order, itemResult.rows.map(toOrderItemRow)));
  }));

  return router;
};
