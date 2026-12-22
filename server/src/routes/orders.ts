import { Router } from 'express';
import { orderRequestSchema, findProduct, productPricePaise, PRODUCTS, type OrderResponse } from '@electromate/shared';
import type { ServerConfig } from '../config.js';
import type { OrderStore } from '../orderStore.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import {
  canonicalJson,
  generateLookupToken,
  generateOrderNumber,
  serializeOrder,
  sha256,
  type OrderRecord,
} from '../lib/orderUtils.js';

const validationFields = (issues: Array<{ path: ReadonlyArray<PropertyKey>; message: string }>) => {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'body';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
};

export const createOrdersRouter = (store: OrderStore, config: ServerConfig): Router => {
  const router = Router();

  router.post(
    '/orders',
    asyncHandler(async (req, res) => {
      const idempotencyKey = req.header('Idempotency-Key') || '';
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
        res
          .status(400)
          .json({
            error: 'validation_error',
            fields: { 'headers.Idempotency-Key': 'A UUID Idempotency-Key is required' },
          });
        return;
      }

      const rawWebsite =
        typeof req.body === 'object' && req.body !== null
          ? String((req.body as { website?: unknown }).website ?? '')
          : '';
      if (rawWebsite.length > 0) {
        const fakeProduct = PRODUCTS[0];
        const unit = fakeProduct ? productPricePaise(fakeProduct) : 0;
        const response: OrderResponse = {
          orderNumber: generateOrderNumber(),
          lookupToken: generateLookupToken(),
          status: 'placed',
          currency: config.currency,
          items: fakeProduct
            ? [
                {
                  productId: fakeProduct.id,
                  name: fakeProduct.name,
                  unitPricePaise: unit,
                  quantity: 1,
                  lineTotalPaise: unit,
                },
              ]
            : [],
          subtotalPaise: unit,
          shippingPaise: 0,
          taxPaise: 0,
          totalPaise: unit,
          createdAt: new Date().toISOString(),
        };
        res.status(201).json(response);
        return;
      }

      const parsed = orderRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'validation_error', fields: validationFields(parsed.error.issues) });
        return;
      }
      const orderRequest = parsed.data;
      const requestHash = sha256(canonicalJson(orderRequest));
      const existing = await store.getByIdempotencyKey(idempotencyKey);
      if (existing) {
        if (existing.order.request_hash !== requestHash) {
          res.status(409).json({ error: 'idempotency_conflict' });
          return;
        }
        res.status(200).json(serializeOrder(existing.order, existing.items));
        return;
      }

      const lines = orderRequest.items.map((item) => {
        const product = findProduct(item.productId);
        if (!product) return { unknownProductId: item.productId } as const;
        const unitPricePaise = productPricePaise(product);
        return {
          product,
          quantity: item.quantity,
          unitPricePaise,
          lineTotalPaise: unitPricePaise * item.quantity,
        } as const;
      });
      const unknown = lines.find((line) => 'unknownProductId' in line);
      if (unknown && 'unknownProductId' in unknown) {
        res.status(422).json({ error: 'unknown_product', productId: unknown.unknownProductId });
        return;
      }
      const validLines = lines as Array<{
        product: NonNullable<ReturnType<typeof findProduct>>;
        quantity: number;
        unitPricePaise: number;
        lineTotalPaise: number;
      }>;
      const subtotalPaise = validLines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
      const shippingPaise = Math.round(subtotalPaise * config.shippingRate);
      const taxPaise = Math.round(subtotalPaise * config.taxRate);
      const totalPaise = subtotalPaise + shippingPaise + taxPaise;

      let orderNumber = generateOrderNumber();
      for (let attempt = 0; attempt < 5; attempt += 1) {
        if (!(await store.getByOrderNumber(orderNumber))) break;
        orderNumber = generateOrderNumber();
        if (attempt === 4) throw new Error('Unable to allocate order number');
      }

      const lookupToken = generateLookupToken();
      const record: OrderRecord = {
        order: {
          order_number: orderNumber,
          lookup_token_hash: sha256(lookupToken),
          idempotency_key: idempotencyKey,
          request_hash: requestHash,
          status: 'placed',
          currency: config.currency,
          subtotal_paise: subtotalPaise,
          shipping_paise: shippingPaise,
          tax_paise: taxPaise,
          total_paise: totalPaise,
          customer_name: orderRequest.customer.name,
          customer_email: orderRequest.customer.email,
          customer_phone: orderRequest.customer.phone,
          address_line1: orderRequest.customer.addressLine1,
          address_line2: orderRequest.customer.addressLine2 || null,
          city: orderRequest.customer.city,
          state: orderRequest.customer.state,
          postal_code: orderRequest.customer.postalCode,
          country: orderRequest.customer.country,
          note: orderRequest.note || null,
          created_at: new Date().toISOString(),
        },
        items: validLines.map((line) => ({
          product_id: line.product.id,
          product_name: line.product.name,
          unit_price_paise: line.unitPricePaise,
          quantity: line.quantity,
          line_total_paise: line.lineTotalPaise,
        })),
      };

      const result = await store.create(record);
      if (result.record.order.request_hash !== requestHash) {
        res.status(409).json({ error: 'idempotency_conflict' });
        return;
      }
      if (result.created) console.info(`Order placed: ${result.record.order.order_number}`);
      res
        .status(result.created ? 201 : 200)
        .json(serializeOrder(result.record.order, result.record.items, result.created ? lookupToken : undefined));
    }),
  );

  router.get(
    '/orders/:orderNumber',
    asyncHandler(async (req, res) => {
      const token = req.header('X-Order-Token') || '';
      const orderNumber = req.params.orderNumber ?? '';
      const record = await store.getByOrderNumber(orderNumber);
      if (!record || sha256(token) !== record.order.lookup_token_hash) {
        res.status(404).json({ error: 'not_found' });
        return;
      }
      res.status(200).json(serializeOrder(record.order, record.items));
    }),
  );

  return router;
};
