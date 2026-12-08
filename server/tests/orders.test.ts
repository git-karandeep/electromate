import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, type CreatedApp } from '../src/app.js';

const key = () => crypto.randomUUID();
const validBody = () => ({
  customer: {
    name: 'Asha Example',
    email: 'ASHA@EXAMPLE.COM',
    phone: '+91 90000-00000',
    addressLine1: '1 Example Road',
    addressLine2: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'India',
  },
  note: 'Test order',
  items: [
    { productId: 2, quantity: 1 },
    { productId: 0, quantity: 2 },
  ],
  website: '',
});

describe('orders API', () => {
  let directory: string;
  let databaseFile: string;
  let created: CreatedApp;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'electromate-test-'));
    databaseFile = path.join(directory, 'test.db');
    created = createApp({ databaseFile, enableRateLimit: false });
  });

  afterEach(async () => {
    await created.db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  it('returns health status', async () => {
    const response = await request(created.app).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('stores a valid order with authoritative integer-paise totals', async () => {
    const response = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(validBody()).expect(201);
    expect(response.body.orderNumber).toMatch(/^EM-\d{8}-[A-Z2-9]{5}$/);
    expect(response.body.status).toBe('placed');
    expect(response.body.currency).toBe('INR');
    expect(response.body.subtotalPaise).toBe(2962900);
    expect(response.body.totalPaise).toBe(2962900);
    expect(response.body.lookupToken).toBeTruthy();

    const count = (await created.db.execute('SELECT COUNT(*) AS count FROM orders')).rows[0] as unknown as { count: number };
    const itemCount = (await created.db.execute('SELECT COUNT(*) AS count FROM order_items')).rows[0] as unknown as { count: number };
    expect(count.count).toBe(1);
    expect(itemCount.count).toBe(2);
  });

  it('ignores client-supplied prices and totals', async () => {
    const body = { ...validBody(), subtotalPaise: 1, totalPaise: 1, currency: 'USD' };
    const response = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(201);
    expect(response.body.subtotalPaise).toBe(2962900);
    expect(response.body.totalPaise).toBe(2962900);
    expect(response.body.currency).toBe('INR');
  });

  it('calculates proportional shipping and tax rates in integer paise', async () => {
    await created.db.close();
    fs.rmSync(databaseFile, { force: true });
    created = createApp({ databaseFile, enableRateLimit: false, config: { shippingRate: 0.1, taxRate: 0.05 } });
    const response = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(validBody()).expect(201);
    expect(response.body.shippingPaise).toBe(296290);
    expect(response.body.taxPaise).toBe(148145);
    expect(response.body.totalPaise).toBe(3407335);
  });

  it('rejects validation errors with field messages', async () => {
    const body = validBody();
    body.customer.email = 'invalid';
    const response = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(400);
    expect(response.body.error).toBe('validation_error');
    expect(response.body.fields['customer.email']).toBeTruthy();
  });

  it('returns 422 for a stale row of the removed catalogue product', async () => {
    await created.db.execute(`
      INSERT INTO products (id, category_id, name, description, price_paise, availability, art_key)
      VALUES (16, 5, '800V DC Distribution Cabinet', 'Removed catalogue product', 15000000, 'Made to order', 'dc')
    `);
    const body = { ...validBody(), items: [{ productId: 16, quantity: 1 }] };
    const response = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(422);
    expect(response.body).toEqual({ error: 'unknown_product', productId: 16 });
  });

  it('returns the same order for a repeated key/body and no duplicate row', async () => {
    const idempotencyKey = key();
    const body = validBody();
    const first = await request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(body).expect(201);
    const second = await request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(body).expect(200);
    expect(second.body.orderNumber).toBe(first.body.orderNumber);
    expect(second.body.lookupToken).toBeUndefined();
    const count = (await created.db.execute('SELECT COUNT(*) AS count FROM orders')).rows[0] as unknown as { count: number };
    expect(count.count).toBe(1);
  });

  it('rejects the same idempotency key with different content', async () => {
    const idempotencyKey = key();
    await request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(validBody()).expect(201);
    const changed = validBody();
    changed.note = 'Different';
    await request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(changed).expect(409);
  });

  it('allows order lookup only with the correct token', async () => {
    const order = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(validBody()).expect(201);
    await request(created.app).get(`/api/orders/${order.body.orderNumber}`).set('X-Order-Token', 'wrong').expect(404);
    const found = await request(created.app)
      .get(`/api/orders/${order.body.orderNumber}`)
      .set('X-Order-Token', order.body.lookupToken)
      .expect(200);
    expect(found.body.orderNumber).toBe(order.body.orderNumber);
    expect(found.body.lookupToken).toBeUndefined();
  });

  it('returns fake success for a filled honeypot without storing an order or items', async () => {
    const body = { ...validBody(), website: 'https://spam.example' };
    const response = await request(created.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(201);

    expect(response.body.orderNumber).toMatch(/^EM-\d{8}-[A-Z2-9]{5}$/);
    expect(response.body.lookupToken).toBeTruthy();
    expect(response.body.status).toBe('placed');
    expect(response.body.currency).toBe('INR');
    expect(response.body.items).toHaveLength(1);
    expect(response.body.totalPaise).toBeGreaterThan(0);

    const count = (await created.db.execute('SELECT COUNT(*) AS count FROM orders')).rows[0] as unknown as { count: number };
    const itemCount = (await created.db.execute('SELECT COUNT(*) AS count FROM order_items')).rows[0] as unknown as { count: number };
    expect(count.count).toBe(0);
    expect(itemCount.count).toBe(0);
  });

  it('rolls back every write when a transaction operation fails', async () => {
    await expect(
      created.db.batch([
        {
          sql: `
            INSERT INTO products (id, category_id, name, description, price_paise, availability, art_key)
            VALUES (99, 5, 'Rollback Probe', 'Rollback probe', 100, 'In stock', 'dc')
          `,
        },
        { sql: 'INSERT INTO missing_table VALUES (1)' },
      ], 'write'),
    ).rejects.toThrow();

    const probe = await created.db.execute('SELECT id FROM products WHERE id = 99');
    expect(probe.rows).toHaveLength(0);
  });

  it('applies migrations idempotently and removes an obsolete unreferenced product when reopened', async () => {
    await created.db.execute(`
      INSERT INTO products (id, category_id, name, description, price_paise, availability, art_key)
      VALUES (16, 5, '800V DC Distribution Cabinet', 'Removed catalogue product', 15000000, 'Made to order', 'dc')
    `);
    await created.db.close();
    const reopened = createApp({ databaseFile, enableRateLimit: false });
    const products = (await reopened.db.execute('SELECT COUNT(*) AS count FROM products')).rows[0] as unknown as { count: number };
    const obsolete = (await reopened.db.execute('SELECT id FROM products WHERE id = 16')).rows[0];
    expect(products.count).toBe(16);
    expect(obsolete).toBeUndefined();
    reopened.db.close();
    created = createApp({ databaseFile, enableRateLimit: false });
  });
});

describe('rate limiting', () => {
  it('returns 429 after the order POST limit', async () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'electromate-rate-'));
    const limited = createApp({ databaseFile: path.join(directory, 'test.db'), enableRateLimit: true });
    try {
      const body = { ...validBody(), items: [{ productId: 999, quantity: 1 }] };
      for (let index = 0; index < 10; index += 1) {
        await request(limited.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(422);
      }
      await request(limited.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(429);
    } finally {
      await limited.db.close();
      fs.rmSync(directory, { recursive: true, force: true });
    }
  }, 20000);
});
