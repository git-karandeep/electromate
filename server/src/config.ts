export interface ServerConfig {
  port: number;
  databaseFile: string;
  databaseUrl: string;
  databaseAuthToken: string;
  allowedOrigin: string;
  shippingRate: number;
  taxRate: number;
  currency: string;
  trustProxy: boolean;
}

const numberFromEnv = (value: string | undefined, fallback: number): number => {
  if (value === undefined || value.trim() === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
};

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): ServerConfig => ({
  port: Math.trunc(numberFromEnv(env.PORT, 3001)),
  databaseFile: env.DATABASE_FILE || './data/electromate.db',
  databaseUrl: env.TURSO_DATABASE_URL || '',
  databaseAuthToken: env.TURSO_AUTH_TOKEN || '',
  allowedOrigin: env.ALLOWED_ORIGIN || 'http://localhost:5173',
  shippingRate: numberFromEnv(env.SHIPPING_RATE, 0),
  taxRate: numberFromEnv(env.TAX_RATE, 0),
  currency: env.CURRENCY || 'INR',
  trustProxy: env.TRUST_PROXY === 'true',
});
