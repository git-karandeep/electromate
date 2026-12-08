import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { createClient as createServerlessClient } from '@tursodatabase/serverless/compat';
import { PRODUCTS, productPricePaise } from '@electromate/shared';

export type SqlValue = null | number | bigint | string | Uint8Array;
export type SqlArgs = readonly SqlValue[];
export type SqlRow = Record<string, unknown>;

export interface SqlResultSet {
  rows: SqlRow[];
  rowsAffected: number;
  lastInsertRowid?: number;
}

export interface SqlStatement {
  sql: string;
  args?: SqlArgs;
}

export type SqlStatementInput = string | SqlStatement;

export interface DatabaseConnectionOptions {
  databaseFile: string;
  databaseUrl: string;
  databaseAuthToken: string;
}

export interface ElectromateDatabase {
  execute(sql: string, args?: SqlArgs): Promise<SqlResultSet>;
  batch(statements: readonly SqlStatementInput[], mode?: 'write' | 'read' | 'deferred'): Promise<SqlResultSet[]>;
  close(): Promise<void>;
}

type DriverRow = Record<string, unknown>;

interface DriverResultSet {
  rows: DriverRow[];
  rowsAffected: number;
  lastInsertRowid?: number | bigint;
}

interface DriverClient {
  execute(statement: { sql: string; args?: SqlValue[] }): Promise<DriverResultSet>;
  batch(statements: Array<{ sql: string; args?: SqlValue[] }>, mode?: string): Promise<DriverResultSet[]>;
  close(): void;
}

const normalizeValue = (value: unknown): unknown => (typeof value === 'bigint' ? Number(value) : value);

const normalizeResult = (result: DriverResultSet): SqlResultSet => ({
  rows: result.rows.map((row) =>
    Object.fromEntries(Object.entries(row).map(([column, value]) => [column, normalizeValue(value)])),
  ),
  rowsAffected: result.rowsAffected,
  ...(result.lastInsertRowid === undefined ? {} : { lastInsertRowid: Number(result.lastInsertRowid) }),
});

const executeLocalStatement = (db: DatabaseSync, sql: string, args: SqlArgs = []): DriverResultSet => {
  const statement = db.prepare(sql);
  const parameters = [...args] as SQLInputValue[];
  if (/^\s*(?:select|with|explain)\b/i.test(sql)) {
    const rows = statement.all(...parameters) as DriverRow[];
    return { rows, rowsAffected: 0 };
  }
  const result = statement.run(...parameters);
  return {
    rows: [],
    rowsAffected: Number(result.changes),
    lastInsertRowid: Number(result.lastInsertRowid),
  };
};

const batchLocalStatements = (db: DatabaseSync, statements: Array<{ sql: string; args?: SqlValue[] }>): DriverResultSet[] => {
  db.exec('BEGIN IMMEDIATE');
  try {
    const results = statements.map((statement) => executeLocalStatement(db, statement.sql, statement.args ?? []));
    db.exec('COMMIT');
    return results;
  } catch (error) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Preserve the original failure if SQLite already rolled the transaction back.
    }
    throw error;
  }
};

const createLocalDriver = (databaseFile: string): DriverClient => {
  if (databaseFile !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(databaseFile)), { recursive: true });
  }

  const db = new DatabaseSync(databaseFile);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `);

  return {
    execute: (statement) => Promise.resolve(executeLocalStatement(db, statement.sql, statement.args ?? [])),
    batch: (statements) => Promise.resolve(batchLocalStatements(db, statements)),
    close: () => db.close(),
  };
};

const createRemoteDriver = (databaseUrl: string, databaseAuthToken: string): DriverClient => {
  const client = createServerlessClient({
    url: databaseUrl,
    ...(databaseAuthToken ? { authToken: databaseAuthToken } : {}),
  });
  return client as unknown as DriverClient;
};

const createDriver = (options: DatabaseConnectionOptions): DriverClient => {
  if (options.databaseUrl) {
    if (process.env.VERCEL && !options.databaseAuthToken) {
      throw new Error('TURSO_AUTH_TOKEN is required when deploying to Vercel');
    }
    return createRemoteDriver(options.databaseUrl, options.databaseAuthToken);
  }

  if (process.env.VERCEL) {
    throw new Error('TURSO_DATABASE_URL is required when deploying to Vercel; local SQLite files are ephemeral');
  }

  return createLocalDriver(options.databaseFile);
};

const splitSqlStatements = (script: string): string[] => {
  const statements: string[] = [];
  let current = '';
  let index = 0;
  let state: 'normal' | 'single' | 'double' | 'backtick' | 'bracket' | 'lineComment' | 'blockComment' = 'normal';

  while (index < script.length) {
    const character = script[index] ?? '';
    const next = script[index + 1] ?? '';

    if (state === 'lineComment') {
      current += character;
      if (character === '\n') state = 'normal';
      index += 1;
      continue;
    }

    if (state === 'blockComment') {
      current += character;
      if (character === '*' && next === '/') {
        current += next;
        index += 2;
        state = 'normal';
      } else {
        index += 1;
      }
      continue;
    }

    if (state === 'single') {
      current += character;
      if (character === "'" && next === "'") {
        current += next;
        index += 2;
      } else {
        if (character === "'") state = 'normal';
        index += 1;
      }
      continue;
    }

    if (state === 'double') {
      current += character;
      if (character === '"' && next === '"') {
        current += next;
        index += 2;
      } else {
        if (character === '"') state = 'normal';
        index += 1;
      }
      continue;
    }

    if (state === 'backtick') {
      current += character;
      if (character === '`') state = 'normal';
      index += 1;
      continue;
    }

    if (state === 'bracket') {
      current += character;
      if (character === ']') state = 'normal';
      index += 1;
      continue;
    }

    if (character === '-' && next === '-') {
      state = 'lineComment';
      current += character + next;
      index += 2;
      continue;
    }
    if (character === '/' && next === '*') {
      state = 'blockComment';
      current += character + next;
      index += 2;
      continue;
    }
    if (character === "'") {
      state = 'single';
      current += character;
      index += 1;
      continue;
    }
    if (character === '"') {
      state = 'double';
      current += character;
      index += 1;
      continue;
    }
    if (character === '`') {
      state = 'backtick';
      current += character;
      index += 1;
      continue;
    }
    if (character === '[') {
      state = 'bracket';
      current += character;
      index += 1;
      continue;
    }
    if (character === ';') {
      const statement = current.trim();
      if (statement) statements.push(statement);
      current = '';
      index += 1;
      continue;
    }

    current += character;
    index += 1;
  }

  const trailing = current.trim();
  if (trailing) statements.push(trailing);
  return statements;
};

const migrationsDirectory = (): string | undefined => {
  const candidates = [path.resolve(process.cwd(), 'migrations'), path.resolve(process.cwd(), 'server/migrations')];
  return candidates.find((candidate) => fs.existsSync(candidate));
};

const applyMigrations = async (client: DriverClient): Promise<void> => {
  const directory = migrationsDirectory();
  if (!directory) throw new Error('Database migrations directory was not found');

  const files = fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const migrationTableExists = async (): Promise<boolean> => {
    const migrationTable = await client.execute({
      sql: "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'",
    });
    return migrationTable.rows.length > 0;
  };

  for (const file of files) {
    if (await migrationTableExists()) {
      const existing = await client.execute({ sql: 'SELECT 1 FROM schema_migrations WHERE version = ?', args: [file] });
      if (existing.rows.length > 0) continue;
    }

    const script = fs.readFileSync(path.join(directory, file), 'utf8');
    const statements: Array<{ sql: string; args?: SqlValue[] }> = splitSqlStatements(script).map((sql) => ({ sql }));
    statements.push({
      sql: 'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
      args: [file, new Date().toISOString()],
    });
    await client.batch(statements, 'write');
  }
};

const numericValue = (value: unknown): number => Number(value);

const requiresProductSync = (rows: DriverRow[]): boolean => {
  const canonicalIds = new Set(PRODUCTS.map((product) => product.id));
  const rowsById = new Map<number, DriverRow>();
  for (const row of rows) rowsById.set(numericValue(row.id), row);

  for (const product of PRODUCTS) {
    const row = rowsById.get(product.id);
    if (!row) return true;
    if (
      numericValue(row.category_id) !== product.categoryId ||
      row.name !== product.name ||
      row.description !== product.description ||
      numericValue(row.price_paise) !== productPricePaise(product) ||
      row.availability !== product.availability ||
      row.art_key !== product.artKey
    ) {
      return true;
    }
  }

  return rows.some((row) => !canonicalIds.has(numericValue(row.id)) && numericValue(row.referenced) === 0);
};

const syncProducts = async (client: DriverClient): Promise<void> => {
  const existing = await client.execute({
    sql: `
      SELECT
        p.id,
        p.category_id,
        p.name,
        p.description,
        p.price_paise,
        p.availability,
        p.art_key,
        EXISTS(SELECT 1 FROM order_items WHERE product_id = p.id) AS referenced
      FROM products p
    `,
  });

  if (!requiresProductSync(existing.rows)) return;

  const currentIds = PRODUCTS.map((product) => product.id);
  const idPlaceholders = currentIds.map(() => '?').join(', ');
  const statements: Array<{ sql: string; args?: SqlValue[] }> = [
    {
      sql: `
        DELETE FROM products
        WHERE id NOT IN (${idPlaceholders})
          AND id NOT IN (SELECT product_id FROM order_items)
      `,
      args: currentIds,
    },
    ...PRODUCTS.map((product) => ({
      sql: `
        INSERT INTO products (id, category_id, name, description, price_paise, availability, art_key)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          category_id = excluded.category_id,
          name = excluded.name,
          description = excluded.description,
          price_paise = excluded.price_paise,
          availability = excluded.availability,
          art_key = excluded.art_key
      `,
      args: [
        product.id,
        product.categoryId,
        product.name,
        product.description,
        productPricePaise(product),
        product.availability,
        product.artKey,
      ],
    })),
  ];

  await client.batch(statements, 'write');
};

const delay = (milliseconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, milliseconds));

const initializeDriver = async (client: DriverClient): Promise<void> => {
  let lastError: unknown;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await applyMigrations(client);
      await syncProducts(client);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 4) await delay(100 * 2 ** attempt + Math.floor(Math.random() * 100));
    }
  }
  throw lastError;
};

export const openDatabase = (options: DatabaseConnectionOptions): ElectromateDatabase => {
  const driver = createDriver(options);
  let closed = false;
  let initialized = false;
  let initializationError: unknown;
  let initializationPromise: Promise<void> | undefined;

  const initialize = (): Promise<void> => {
    if (initialized) return Promise.resolve();
    initializationPromise ??= initializeDriver(driver).then(
      () => {
        initialized = true;
        initializationError = undefined;
      },
      (error) => {
        initializationError = error;
        initializationPromise = undefined;
      },
    );
    return initializationPromise;
  };

  void initialize();

  const ensureReady = async (): Promise<void> => {
    if (closed) throw new Error('Database is closed');
    await initialize();
    if (initializationError) throw initializationError;
    if (closed) throw new Error('Database is closed');
  };

  return {
    execute: async (sql, args = []) => {
      await ensureReady();
      return normalizeResult(await driver.execute({ sql, args: [...args] }));
    },
    batch: async (statements, mode = 'write') => {
      await ensureReady();
      const driverStatements = statements.map((statement) =>
        typeof statement === 'string' ? { sql: statement } : { sql: statement.sql, args: [...(statement.args ?? [])] },
      );
      const results = await driver.batch(driverStatements, mode);
      return results.map(normalizeResult);
    },
    close: async () => {
      if (closed) return;
      closed = true;
      const pendingInitialization = initializationPromise;
      if (pendingInitialization) await pendingInitialization;
      driver.close();
    },
  };
};
