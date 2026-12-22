import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sha256, type OrderRecord } from '../src/lib/orderUtils.js';
import { VercelBlobOrderStore } from '../src/orderStore.js';

const blobMock = vi.hoisted(() => {
  const objects = new Map<string, { body: string; etag: string }>();
  let counter = 0;
  return {
    objects,
    resetCounter: () => (counter = 0),
    get: vi.fn(async (pathname: string) => {
      const stored = objects.get(pathname);
      if (!stored) return null;
      return {
        statusCode: 200,
        stream: new Response(stored.body).body,
        blob: { etag: stored.etag },
      };
    }),
    put: vi.fn(async (pathname: string, body: string, options: { allowOverwrite?: boolean; ifMatch?: string }) => {
      const existing = objects.get(pathname);
      if (existing && !options.allowOverwrite) throw new Error('Blob already exists');
      if (options.ifMatch && options.ifMatch !== existing?.etag) throw new Error('Blob ETag does not match');
      counter += 1;
      const etag = `etag-${counter}`;
      objects.set(pathname, { body, etag });
      return { etag };
    }),
  };
});

vi.mock('@vercel/blob', () => ({
  get: blobMock.get,
  put: blobMock.put,
}));

const orderRecord = (): OrderRecord => ({
  order: {
    order_number: 'EM-20261222-ABCDE',
    lookup_token_hash: 'lookup-token-hash',
    idempotency_key: 'f2ccde1d-e05e-47fa-bf27-d0a91d1dce46',
    request_hash: 'request-hash',
    status: 'placed',
    currency: 'INR',
    subtotal_paise: 189900,
    shipping_paise: 0,
    tax_paise: 0,
    total_paise: 189900,
    customer_name: 'Asha Example',
    customer_email: 'asha@example.com',
    customer_phone: '+91900000000',
    address_line1: '1 Example Road',
    address_line2: null,
    city: 'Bengaluru',
    state: 'Karnataka',
    postal_code: '560001',
    country: 'India',
    note: null,
    created_at: '2026-12-22T00:00:00.000Z',
  },
  items: [
    {
      product_id: 2,
      product_name: 'Online UPS 600VA',
      unit_price_paise: 189900,
      quantity: 1,
      line_total_paise: 189900,
    },
  ],
});

describe('VercelBlobOrderStore', () => {
  beforeEach(() => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'test-blob-token');
    vi.stubEnv('VERCEL_OIDC_TOKEN', '');
    vi.stubEnv('BLOB_STORE_ID', '');
    blobMock.objects.clear();
    blobMock.resetCounter();
    blobMock.get.mockClear();
    blobMock.put.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('stores private order records and resolves them by order number and idempotency key', async () => {
    const store = new VercelBlobOrderStore();
    const record = orderRecord();

    await expect(store.create(record)).resolves.toEqual({ record, created: true });

    expect(blobMock.put).toHaveBeenCalledWith(
      `records/${sha256(record.order.idempotency_key ?? '')}.json`,
      JSON.stringify(record),
      expect.objectContaining({ access: 'private', addRandomSuffix: false, token: 'test-blob-token' }),
    );
    await expect(store.getByOrderNumber(record.order.order_number)).resolves.toEqual(record);
    await expect(store.getByIdempotencyKey(record.order.idempotency_key ?? '')).resolves.toEqual(record);
    expect(blobMock.get).toHaveBeenCalledWith(
      `orders/${sha256(record.order.order_number)}.json`,
      expect.objectContaining({ access: 'private', token: 'test-blob-token' }),
    );
  });

  it('passes the OIDC token and store id when no read-write token is configured', async () => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', '');
    vi.stubEnv('VERCEL_OIDC_TOKEN', 'test-oidc-token');
    vi.stubEnv('BLOB_STORE_ID', 'test-store');

    await new VercelBlobOrderStore().create(orderRecord());

    expect(blobMock.put).toHaveBeenCalledWith(
      expect.stringMatching(/^records\//),
      expect.any(String),
      expect.objectContaining({ oidcToken: 'test-oidc-token', storeId: 'test-store' }),
    );
  });

  it('reports a clear error when no Blob credentials are configured', async () => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', '');
    vi.stubEnv('VERCEL_OIDC_TOKEN', '');
    vi.stubEnv('BLOB_STORE_ID', '');

    await expect(new VercelBlobOrderStore().create(orderRecord())).rejects.toThrow(
      'Vercel Blob credentials are missing.',
    );
  });

  it('returns the original record when creation is retried with the same idempotency key', async () => {
    const store = new VercelBlobOrderStore();
    const original = orderRecord();
    await store.create(original);

    const retry = {
      ...original,
      order: { ...original.order, order_number: 'EM-20261222-FGHIJ' },
    };
    await expect(store.create(retry)).resolves.toEqual({ record: original, created: false });
    expect(blobMock.objects.size).toBe(2);
    expect(await store.getByOrderNumber(original.order.order_number)).toEqual(original);
  });

  it('allocates another order number if a concurrent order claims the same number', async () => {
    const store = new VercelBlobOrderStore();
    const first = orderRecord();
    await store.create(first);

    const second = orderRecord();
    second.order.idempotency_key = '91a94d8c-6499-4c28-9c2c-6833e312eb49';
    const result = await store.create(second);

    expect(result.created).toBe(true);
    expect(result.record.order.order_number).not.toBe(first.order.order_number);
    await expect(store.getByOrderNumber(result.record.order.order_number)).resolves.toEqual(result.record);
  });
});
