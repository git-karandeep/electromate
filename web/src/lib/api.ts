import type { OrderRequest, OrderResponse } from '@electromate/shared';

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    if (fields) this.fields = fields;
  }
}

export const createOrder = async (payload: OrderRequest, idempotencyKey: string, timeoutMs = 10000): Promise<OrderResponse> => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const body: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
      const fields = typeof body === 'object' && body !== null && 'fields' in body ? (body as { fields?: Record<string, string> }).fields : undefined;
      throw new ApiError('Order request failed', response.status, fields);
    }
    return body as OrderResponse;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof DOMException && error.name === 'AbortError' ? 'Order request timed out' : 'Network error', 0);
  } finally {
    window.clearTimeout(timeout);
  }
};
