import type { OrderRecord } from '../../src/lib/orderUtils.js';
import type { OrderStore } from '../../src/orderStore.js';

export class InMemoryOrderStore implements OrderStore {
  private readonly recordsByOrderNumber = new Map<string, OrderRecord>();
  private readonly recordsByIdempotencyKey = new Map<string, OrderRecord>();

  async getByOrderNumber(orderNumber: string): Promise<OrderRecord | null> {
    return this.recordsByOrderNumber.get(orderNumber) ?? null;
  }

  async getByIdempotencyKey(idempotencyKey: string): Promise<OrderRecord | null> {
    return this.recordsByIdempotencyKey.get(idempotencyKey) ?? null;
  }

  async create(record: OrderRecord): Promise<{ record: OrderRecord; created: boolean }> {
    const existing = this.recordsByIdempotencyKey.get(record.order.idempotency_key);
    if (existing) return { record: existing, created: false };
    if (this.recordsByOrderNumber.has(record.order.order_number)) throw new Error('Duplicate order number');
    this.recordsByOrderNumber.set(record.order.order_number, record);
    this.recordsByIdempotencyKey.set(record.order.idempotency_key, record);
    return { record, created: true };
  }

  get size(): number {
    return this.recordsByOrderNumber.size;
  }
}
