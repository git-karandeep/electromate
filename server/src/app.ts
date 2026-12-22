import type { IncomingMessage, RequestListener, ServerResponse } from 'node:http';
import { loadConfig, type ServerConfig } from './config.js';
import { VercelBlobOrderStore, type OrderStore } from './orderStore.js';
import { createOrderLookupHandler, createOrdersHandler } from './routes/orders.js';
import { HttpError, sendJson, type ApiHandler } from './lib/http.js';

export interface AppOptions {
  orderStore?: OrderStore;
  config?: Partial<ServerConfig>;
  enableRateLimit?: boolean;
}

export interface CreatedApp {
  app: RequestListener;
  handlers: {
    health: RequestListener;
    orders: RequestListener;
    order: RequestListener;
  };
  orderStore: OrderStore;
  config: ServerConfig;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const securityHeaders = (response: ServerResponse): void => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
};

const clientIp = (request: IncomingMessage, trustProxy: boolean): string => {
  if (!trustProxy) return request.socket.remoteAddress || 'unknown';
  const forwardedFor = request.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string') return forwardedFor.split(',')[0]?.trim() || 'unknown';
  if (Array.isArray(forwardedFor)) return forwardedFor[0]?.split(',')[0]?.trim() || 'unknown';
  return request.socket.remoteAddress || 'unknown';
};

const withApiMiddleware =
  (
    handler: ApiHandler,
    config: ServerConfig,
    options: { enableRateLimit: boolean; orderPostLimit?: boolean },
    rateLimits: Map<string, RateLimitEntry>,
  ): RequestListener =>
  (request, response) => {
    securityHeaders(response);
    const origin = request.headers.origin;
    if (origin && origin === config.allowedOrigin) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key, X-Order-Token');
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }

    if (request.method === 'OPTIONS') {
      response.statusCode = origin === config.allowedOrigin ? 204 : 403;
      response.end();
      return;
    }

    if (options.enableRateLimit) {
      const now = Date.now();
      for (const [key, entry] of rateLimits) {
        if (entry.resetAt <= now) rateLimits.delete(key);
      }

      const ip = clientIp(request, config.trustProxy);
      const limits = [
        { key: `api:${ip}`, limit: 100, windowMs: 15 * 60 * 1000 },
        ...(options.orderPostLimit && request.method === 'POST'
          ? [{ key: `orders:${ip}`, limit: 10, windowMs: 60 * 60 * 1000 }]
          : []),
      ];
      for (const limit of limits) {
        const entry = rateLimits.get(limit.key) ?? { count: 0, resetAt: now + limit.windowMs };
        entry.count += 1;
        rateLimits.set(limit.key, entry);
        response.setHeader('RateLimit-Limit', limit.limit);
        response.setHeader('RateLimit-Remaining', Math.max(0, limit.limit - entry.count));
        response.setHeader('RateLimit-Reset', Math.ceil((entry.resetAt - now) / 1000));
        if (entry.count > limit.limit) {
          sendJson(response, 429, { error: 'rate_limited' });
          return;
        }
      }
    }

    response.on('finish', () => {
      const pathname = new URL(request.url || '/', 'http://localhost').pathname;
      console.info(`${request.method} ${pathname} ${response.statusCode}`);
    });

    void handler(request, response).catch((error: unknown) => {
      if (error instanceof HttpError) {
        sendJson(response, error.status, error.payload);
        return;
      }
      console.error(error instanceof Error ? error.message : 'Unknown server error');
      if (!response.headersSent) sendJson(response, 500, { error: 'server_error' });
      else response.end();
    });
  };

const healthHandler: ApiHandler = async (request, response) => {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    sendJson(response, 405, { error: 'method_not_allowed' });
    return;
  }
  sendJson(response, 200, { status: 'ok' });
};

export const createApp = (options: AppOptions = {}): CreatedApp => {
  const config: ServerConfig = { ...loadConfig(), ...options.config };
  const orderStore = options.orderStore ?? new VercelBlobOrderStore();
  const enableRateLimit = options.enableRateLimit !== false;
  const rateLimits = new Map<string, RateLimitEntry>();
  const handlers = {
    health: withApiMiddleware(healthHandler, config, { enableRateLimit }, rateLimits),
    orders: withApiMiddleware(
      createOrdersHandler(orderStore, config),
      config,
      { enableRateLimit, orderPostLimit: true },
      rateLimits,
    ),
    order: withApiMiddleware(createOrderLookupHandler(orderStore), config, { enableRateLimit }, rateLimits),
  };

  const app: RequestListener = (request, response) => {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname === '/api/health') {
      handlers.health(request, response);
      return;
    }
    if (pathname === '/api/orders') {
      handlers.orders(request, response);
      return;
    }
    if (pathname.startsWith('/api/orders/')) {
      handlers.order(request, response);
      return;
    }
    sendJson(response, 404, { error: 'not_found' });
  };

  return { app, handlers, orderStore, config };
};
