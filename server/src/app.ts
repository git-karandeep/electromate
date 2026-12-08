import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig, type ServerConfig } from './config.js';
import { openDatabase, type ElectromateDatabase } from './db.js';
import { createOrdersRouter } from './routes/orders.js';
import { asyncHandler } from './lib/asyncHandler.js';

export interface AppOptions {
  databaseFile?: string;
  config?: Partial<ServerConfig>;
  enableRateLimit?: boolean;
}

export interface CreatedApp {
  app: Express;
  db: ElectromateDatabase;
  config: ServerConfig;
}

export const createApp = (options: AppOptions = {}): CreatedApp => {
  const config: ServerConfig = { ...loadConfig(), ...options.config };
  const db = openDatabase({
    databaseFile: options.databaseFile || config.databaseFile,
    databaseUrl: config.databaseUrl,
    databaseAuthToken: config.databaseAuthToken,
  });
  const app = express();

  if (config.trustProxy) app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
    }),
  );
  app.use(express.json({ limit: '20kb' }));

  app.use((req, res, next) => {
    const origin = req.header('Origin');
    if (origin && origin === config.allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key, X-Order-Token');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(origin === config.allowedOrigin ? 204 : 403);
      return;
    }
    next();
  });

  if (options.enableRateLimit !== false) {
    app.use(
      '/api',
      rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        standardHeaders: true,
        legacyHeaders: false,
      }),
    );
    app.use(
      '/api/orders',
      rateLimit({
        windowMs: 60 * 60 * 1000,
        limit: 10,
        standardHeaders: true,
        legacyHeaders: false,
        skip: (req) => req.method !== 'POST',
      }),
    );
  }

  app.use((req, res, next) => {
    res.on('finish', () => {
      console.info(`${req.method} ${req.path} ${res.statusCode}`);
    });
    next();
  });

  app.get('/api/health', asyncHandler(async (_req, res) => {
    await db.execute('SELECT 1');
    res.json({ status: 'ok' });
  }));
  app.use('/api', createOrdersRouter(db, config));

  const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
  const webDist = path.resolve(currentDirectory, '../../web/dist');
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist, { index: 'index.html', maxAge: '1h' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'not_found' });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    void _next;
    if (error instanceof SyntaxError) {
      res.status(400).json({ error: 'validation_error', fields: { body: 'Malformed JSON' } });
      return;
    }
    console.error(error instanceof Error ? error.message : 'Unknown server error');
    res.status(500).json({ error: 'server_error' });
  });

  return { app, db, config };
};
