import { get, put } from '@vercel/blob';
import { generateOrderNumber, parseOrderRecord, sha256, type OrderRecord } from './lib/orderUtils.js';

export interface OrderStore {
  getByOrderNumber(orderNumber: string): Promise<OrderRecord | null>;
  getByIdempotencyKey(idempotencyKey: string): Promise<OrderRecord | null>;
  create(record: OrderRecord): Promise<{ record: OrderRecord; created: boolean }>;
}

interface OrderPointer {
  recordPath: string;
}

const recordPathFor = (record: OrderRecord): string => `records/${sha256(record.order.idempotency_key)}.json`;

const orderPointerPath = (orderNumber: string): string => `orders/${sha256(orderNumber)}.json`;

const getBlobCredentials = (): { token: string } | { oidcToken: string; storeId: string } => {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) return { token };

  const oidcToken = process.env.VERCEL_OIDC_TOKEN;
  const storeId = process.env.BLOB_STORE_ID;
  if (oidcToken && storeId) return { oidcToken, storeId };

  throw new Error(
    'Vercel Blob credentials are missing. Set BLOB_READ_WRITE_TOKEN or VERCEL_OIDC_TOKEN with BLOB_STORE_ID.',
  );
};

const parsePointer = (value: unknown): OrderPointer => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Stored order pointer has an invalid shape');
  }
  const recordPath = (value as Record<string, unknown>).recordPath;
  if (typeof recordPath !== 'string' || !recordPath.startsWith('records/')) {
    throw new Error('Stored order pointer has an invalid shape');
  }
  return { recordPath };
};

const readJsonWithEtag = async (pathname: string): Promise<{ value: unknown; etag: string } | null> => {
  const blob = await get(pathname, { access: 'private', useCache: false, ...getBlobCredentials() });
  if (!blob || blob.statusCode !== 200 || !blob.stream) return null;
  const body = await new Response(blob.stream).text();
  try {
    return { value: JSON.parse(body) as unknown, etag: blob.blob.etag };
  } catch (error) {
    throw new Error(`Blob record ${pathname} contains invalid JSON`, { cause: error });
  }
};

const readJson = async (pathname: string): Promise<unknown | null> => (await readJsonWithEtag(pathname))?.value ?? null;

const writeJson = async (pathname: string, value: unknown, conditionalEtag?: string): Promise<{ etag: string }> => {
  const result = await put(pathname, JSON.stringify(value), {
    access: 'private',
    addRandomSuffix: false,
    contentType: 'application/json',
    ...getBlobCredentials(),
    ...(conditionalEtag ? { allowOverwrite: true, ifMatch: conditionalEtag } : {}),
  });
  return { etag: result.etag };
};

export class VercelBlobOrderStore implements OrderStore {
  private async getRecord(pathname: string): Promise<OrderRecord | null> {
    const value = await readJson(pathname);
    return value === null ? null : parseOrderRecord(value);
  }

  private async getRecordWithEtag(pathname: string): Promise<{ record: OrderRecord; etag: string } | null> {
    const stored = await readJsonWithEtag(pathname);
    return stored ? { record: parseOrderRecord(stored.value), etag: stored.etag } : null;
  }

  private async getPointer(pathname: string): Promise<OrderPointer | null> {
    const value = await readJson(pathname);
    return value === null ? null : parsePointer(value);
  }

  private async ensureOrderPointer(
    initialRecord: OrderRecord,
    initialEtag: string,
    allowReallocate = false,
  ): Promise<{ record: OrderRecord; etag: string }> {
    let record = initialRecord;
    let etag = initialEtag;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const pointerPath = orderPointerPath(record.order.order_number);
      const recordPath = recordPathFor(record);
      try {
        await writeJson(pointerPath, { recordPath });
        return { record, etag };
      } catch (error) {
        const existing = await this.getPointer(pointerPath);
        if (existing?.recordPath === recordPath) return { record, etag };
        if (!existing || !allowReallocate) throw error;

        const replacement: OrderRecord = {
          ...record,
          order: { ...record.order, order_number: generateOrderNumber() },
        };
        try {
          const updated = await writeJson(recordPath, replacement, etag);
          record = replacement;
          etag = updated.etag;
        } catch (updateError) {
          const latest = await this.getRecordWithEtag(recordPath);
          if (!latest) throw updateError;
          record = latest.record;
          etag = latest.etag;
        }
      }
    }
    throw new Error('Unable to allocate a unique order number');
  }

  async getByOrderNumber(orderNumber: string): Promise<OrderRecord | null> {
    const pointer = await this.getPointer(orderPointerPath(orderNumber));
    if (pointer) {
      const record = await this.getRecord(pointer.recordPath);
      if (!record) throw new Error(`Stored order record for ${orderNumber} is missing`);
      if (record.order.order_number !== orderNumber) {
        throw new Error(`Stored order number does not match ${orderNumber}`);
      }
      return record;
    }
    return null;
  }

  async getByIdempotencyKey(idempotencyKey: string): Promise<OrderRecord | null> {
    const stored = await this.getRecordWithEtag(`records/${sha256(idempotencyKey)}.json`);
    if (stored) {
      if (stored.record.order.idempotency_key !== idempotencyKey) {
        throw new Error('Stored idempotency key does not match its record path');
      }
      return (await this.ensureOrderPointer(stored.record, stored.etag, true)).record;
    }
    return null;
  }

  async create(record: OrderRecord): Promise<{ record: OrderRecord; created: boolean }> {
    const pathname = recordPathFor(record);
    let storedRecord = record;
    let created = true;
    let etag: string;
    try {
      etag = (await writeJson(pathname, record)).etag;
    } catch (error) {
      const existing = await this.getRecordWithEtag(pathname);
      if (!existing) throw error;
      if (existing.record.order.idempotency_key !== record.order.idempotency_key) {
        throw new Error('Stored order id collides with a different idempotency key', { cause: error });
      }
      storedRecord = existing.record;
      etag = existing.etag;
      created = false;
    }
    const ensured = await this.ensureOrderPointer(storedRecord, etag, created);
    return { record: ensured.record, created };
  }
}
