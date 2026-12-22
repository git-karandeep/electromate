import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp, type CreatedApp } from '../src/app.js';
import { InMemoryOrderStore } from './support/InMemoryOrderStore.js';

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
  let orderStore: InMemoryOrderStore;
  let created: CreatedApp;

  beforeEach(() => {
    orderStore = new InMemoryOrderStore();
    created = createApp({ orderStore, enableRateLimit: false });
  });

  it('returns health status', async () => {
    const response = await request(created.app).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('rejects malformed JSON and oversized order requests', async () => {
    await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .set('Content-Type', 'application/json')
      .send('{')
      .expect(400, { error: 'validation_error', fields: { body: 'Malformed JSON' } });

    await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ website: 'a'.repeat(21 * 1024) }))
      .expect(413, { error: 'payload_too_large' });
  });

  it('stores a valid order with authoritative integer-paise totals', async () => {
    const idempotencyKey = key();
    const response = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', idempotencyKey)
      .send(validBody())
      .expect(201);
    expect(response.body.orderNumber).toMatch(/^EM-\d{8}-[A-Z2-9]{5}$/);
    expect(response.body.status).toBe('placed');
    expect(response.body.currency).toBe('INR');
    expect(response.body.subtotalPaise).toBe(3073900);
    expect(response.body.totalPaise).toBe(3073900);
    expect(response.body.lookupToken).toBeTruthy();
    expect(await orderStore.getByIdempotencyKey(idempotencyKey)).not.toBeNull();
  });

  it('ignores client-supplied prices and totals', async () => {
    const body = { ...validBody(), subtotalPaise: 1, totalPaise: 1, currency: 'USD' };
    const response = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .send(body)
      .expect(201);
    expect(response.body.subtotalPaise).toBe(3073900);
    expect(response.body.totalPaise).toBe(3073900);
    expect(response.body.currency).toBe('INR');
  });

  it('calculates proportional shipping and tax rates in integer paise', async () => {
    created = createApp({ orderStore, enableRateLimit: false, config: { shippingRate: 0.1, taxRate: 0.05 } });
    const response = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .send(validBody())
      .expect(201);
    expect(response.body.shippingPaise).toBe(307390);
    expect(response.body.taxPaise).toBe(153695);
    expect(response.body.totalPaise).toBe(3534985);
  });

  it('rejects validation errors with field messages', async () => {
    const body = validBody();
    body.customer.email = 'invalid';
    const response = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .send(body)
      .expect(400);
    expect(response.body.error).toBe('validation_error');
    expect(response.body.fields['customer.email']).toBeTruthy();
  });

  it('returns 422 for an unknown catalogue product', async () => {
    const body = { ...validBody(), items: [{ productId: 16, quantity: 1 }] };
    const response = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .send(body)
      .expect(422);
    expect(response.body).toEqual({ error: 'unknown_product', productId: 16 });
  });

  it('returns the same order for a repeated key/body and no duplicate record', async () => {
    const idempotencyKey = key();
    const body = validBody();
    const first = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', idempotencyKey)
      .send(body)
      .expect(201);
    const second = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', idempotencyKey)
      .send(body)
      .expect(200);
    expect(second.body.orderNumber).toBe(first.body.orderNumber);
    expect(second.body.lookupToken).toBeUndefined();
    expect(orderStore.size).toBe(1);
  });

  it('rejects the same idempotency key with different content', async () => {
    const idempotencyKey = key();
    await request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(validBody()).expect(201);
    const changed = validBody();
    changed.note = 'Different';
    await request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(changed).expect(409);
  });

  it('allows order lookup only with the correct token', async () => {
    const order = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .send(validBody())
      .expect(201);
    await request(created.app).get(`/api/orders/${order.body.orderNumber}`).set('X-Order-Token', 'wrong').expect(404);
    const found = await request(created.app)
      .get(`/api/orders/${order.body.orderNumber}`)
      .set('X-Order-Token', order.body.lookupToken)
      .expect(200);
    expect(found.body.orderNumber).toBe(order.body.orderNumber);
    expect(found.body.lookupToken).toBeUndefined();
  });

  it('returns fake success for a filled honeypot without storing an order', async () => {
    const body = { ...validBody(), website: 'https://spam.example' };
    const response = await request(created.app)
      .post('/api/orders')
      .set('Idempotency-Key', key())
      .send(body)
      .expect(201);

    expect(response.body.orderNumber).toMatch(/^EM-\d{8}-[A-Z2-9]{5}$/);
    expect(response.body.lookupToken).toBeTruthy();
    expect(response.body.status).toBe('placed');
    expect(response.body.currency).toBe('INR');
    expect(response.body.items).toHaveLength(1);
    expect(response.body.totalPaise).toBeGreaterThan(0);
    expect(orderStore.size).toBe(0);
  });

  it('returns one persisted order for concurrent requests with the same idempotency key', async () => {
    const idempotencyKey = key();
    const responses = await Promise.all([
      request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(validBody()),
      request(created.app).post('/api/orders').set('Idempotency-Key', idempotencyKey).send(validBody()),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 201]);
    expect(responses[0]?.body.orderNumber).toBe(responses[1]?.body.orderNumber);
    expect(orderStore.size).toBe(1);
  });
});

describe('rate limiting', () => {
  it('returns 429 after the order POST limit', async () => {
    const limited = createApp({ orderStore: new InMemoryOrderStore(), enableRateLimit: true });
    const body = { ...validBody(), items: [{ productId: 999, quantity: 1 }] };
    for (let index = 0; index < 10; index += 1) {
      await request(limited.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(422);
    }
    await request(limited.app).post('/api/orders').set('Idempotency-Key', key()).send(body).expect(429);
  }, 20000);
});
