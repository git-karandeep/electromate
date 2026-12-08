import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { orderRequestSchema, PRODUCTS, productPricePaise, type OrderResponse } from '@electromate/shared';
import type { ServerConfig } from '../config.js';
import { withTransaction } from '../db.js';
import {
  canonicalJson,
  generateLookupToken,
  generateOrderNumber,
  serializeOrder,
  sha256,
  type OrderItemRow,
  type OrderRow,
} from '../lib/orderUtils.js';

interface ProductRow {
  id: number;
  name: string;
  price_paise: number;
}

const isUniqueOrderNumberError = (error: unknown): boolean =>
  error instanceof Error && error.message.includes('UNIQUE') && error.message.includes('order_number');

const validationFields = (issues: Array<{ path: ReadonlyArray<PropertyKey>; message: string }>) => {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'body';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
};

export const createOrdersRouter = (db: DatabaseSync, config: ServerConfig): Router => {
  const router = Router();

  router.post('/orders', (req, res, next) => {
    try {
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

      const productStatement = db.prepare('SELECT id, name, price_paise FROM products WHERE id = ?');
      const lines: Array<
        | { unknownProductId: number }
        | { product: ProductRow; quantity: number; lineTotalPaise: number }
      > = orderRequest.items.map((item: { productId: number; quantity: number }) => {
        if (!PRODUCTS.some((currentProduct) => currentProduct.id === item.productId)) {
          return { unknownProductId: item.productId } as const;
        }
        const product = productStatement.get(item.productId) as ProductRow | undefined;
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

      const requestHash = sha256(canonicalJson(orderRequest));
      const existing = db.prepare('SELECT * FROM orders WHERE idempotency_key = ?').get(idempotencyKey) as OrderRow | undefined;
      if (existing) {
        if (existing.request_hash !== requestHash) {
          res.status(409).json({ error: 'idempotency_conflict' });
          return;
        }
        const existingItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(existing.id) as unknown as OrderItemRow[];
        res.status(200).json(serializeOrder(existing, existingItems));
        return;
      }

      const subtotalPaise = validLines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
      const shippingPaise = Math.round(subtotalPaise * config.shippingRate);
      const taxPaise = Math.round(subtotalPaise * config.taxRate);
      const totalPaise = subtotalPaise + shippingPaise + taxPaise;
      const lookupToken = generateLookupToken();
      const lookupTokenHash = sha256(lookupToken);

      const insertOrder = db.prepare(`
        INSERT INTO orders (
          order_number, lookup_token_hash, idempotency_key, request_hash, status, currency,
          subtotal_paise, shipping_paise, tax_paise, total_paise,
          customer_name, customer_email, customer_phone, address_line1, address_line2,
          city, state, postal_code, country, note
        ) VALUES (?, ?, ?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, unit_price_paise, quantity, line_total_paise)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const readCreated = db.prepare('SELECT * FROM orders WHERE id = ?');

      let created: OrderRow | undefined;
      for (let attempt = 0; attempt < 5 && !created; attempt += 1) {
        const orderNumber = generateOrderNumber();
        try {
          created = withTransaction(db, () => {
            const result = insertOrder.run(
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
            );
            const orderId = Number(result.lastInsertRowid);
            for (const line of validLines) {
              insertItem.run(orderId, line.product.id, line.product.name, line.product.price_paise, line.quantity, line.lineTotalPaise);
            }
            return readCreated.get(orderId) as unknown as OrderRow;
          });
        } catch (error) {
          if (!isUniqueOrderNumberError(error) || attempt === 4) throw error;
        }
      }

      if (!created) throw new Error('Unable to allocate order number');
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(created.id) as unknown as OrderItemRow[];
      console.info(`Order placed: ${created.order_number}`);
      res.status(201).json(serializeOrder(created, items, lookupToken));
    } catch (error) {
      next(error);
    }
  });

  router.get('/orders/:orderNumber', (req, res) => {
    const token = req.header('X-Order-Token') || '';
    const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber) as OrderRow | undefined;
    if (!order || sha256(token) !== order.lookup_token_hash) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id) as unknown as OrderItemRow[];
    res.status(200).json(serializeOrder(order, items));
  });

  return router;
};
