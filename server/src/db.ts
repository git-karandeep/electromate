import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { PRODUCTS, productPricePaise } from '@electromate/shared';

export type ElectromateDatabase = Database.Database;

export const openDatabase = (databaseFile: string): ElectromateDatabase => {
  if (databaseFile !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(databaseFile)), { recursive: true });
  }

  const db = new Database(databaseFile);
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  applyMigrations(db);
  upsertProducts(db);
  return db;
};

const applyMigrations = (db: ElectromateDatabase): void => {
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  const fallbackDir = path.resolve(process.cwd(), 'server/migrations');
  const directory = fs.existsSync(migrationsDir) ? migrationsDir : fallbackDir;
  if (!fs.existsSync(directory)) return;

  const files = fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const migrationTableExists = () =>
    Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'").get());
  const hasMigration = (version: string) =>
    migrationTableExists() ? db.prepare('SELECT 1 FROM schema_migrations WHERE version = ?').get(version) : undefined;

  for (const file of files) {
    if (hasMigration(file)) continue;
    const sql = fs.readFileSync(path.join(directory, file), 'utf8');
    db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)').run(file, new Date().toISOString());
    })();
  }
};

const upsertProducts = (db: ElectromateDatabase): void => {
  const statement = db.prepare(`
    INSERT INTO products (id, category_id, name, description, price_paise, availability, art_key)
    VALUES (@id, @categoryId, @name, @description, @pricePaise, @availability, @artKey)
    ON CONFLICT(id) DO UPDATE SET
      category_id = excluded.category_id,
      name = excluded.name,
      description = excluded.description,
      price_paise = excluded.price_paise,
      availability = excluded.availability,
      art_key = excluded.art_key
  `);
  const currentIds = PRODUCTS.map((product) => product.id);
  const idPlaceholders = currentIds.map(() => '?').join(', ');
  const deleteObsolete = db.prepare(`
    DELETE FROM products
    WHERE id NOT IN (${idPlaceholders})
      AND id NOT IN (SELECT product_id FROM order_items)
  `);

  db.transaction(() => {
    deleteObsolete.run(...currentIds);
    for (const product of PRODUCTS) {
      statement.run({ ...product, pricePaise: productPricePaise(product) });
    }
  })();
};
