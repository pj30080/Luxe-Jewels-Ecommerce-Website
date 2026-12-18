const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const { DatabaseSync } = require("node:sqlite");

let pgPool = null;
let sqliteDb = null;
let activeDriver = "sqlite";

const SQLITE_SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  price REAL NOT NULL,
  original_price REAL,
  material TEXT,
  purity TEXT,
  sizes TEXT DEFAULT '["Standard"]',
  stock INTEGER NOT NULL DEFAULT 10,
  rating REAL DEFAULT 4.8,
  review_count INTEGER DEFAULT 0,
  image_url TEXT NOT NULL,
  gallery_images TEXT DEFAULT '[]',
  is_featured INTEGER DEFAULT 0,
  is_bestseller INTEGER DEFAULT 0,
  is_new_arrival INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  selected_size TEXT NOT NULL DEFAULT 'Standard',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, product_id, selected_size)
);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'simulated_unpaid',
  order_status TEXT NOT NULL DEFAULT 'Pending',
  subtotal REAL NOT NULL,
  discount_amount REAL NOT NULL DEFAULT 0,
  shipping_fee REAL NOT NULL DEFAULT 0,
  total_amount REAL NOT NULL,
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  selected_size TEXT,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  line_total REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`;

function normalizeParamForSqlite(val) {
  if (val === undefined) return null;
  if (typeof val === "boolean") return val ? 1 : 0;
  return val;
}

function adaptSqlForSqlite(sql, params = []) {
  const orderedParams = [];
  const adaptedSql = sql.replace(/\$(\d+)/g, (_, idxStr) => {
    const index = Number(idxStr) - 1;
    orderedParams.push(normalizeParamForSqlite(params[index]));
    return "?";
  });
  return { adaptedSql, orderedParams };
}

function runSqliteQuery(dbInstance, sql, params = []) {
  const { adaptedSql, orderedParams } = adaptSqlForSqlite(sql, params);
  const trimmed = adaptedSql.trim();
  const stmt = dbInstance.prepare(trimmed);
  const returnsRows =
    /^(SELECT|WITH|PRAGMA)\b/i.test(trimmed) || /\bRETURNING\b/i.test(trimmed);

  if (returnsRows) {
    const rows = stmt.all(...orderedParams);
    return { rows, rowCount: rows.length };
  }

  const info = stmt.run(...orderedParams);
  return {
    rows: [],
    rowCount: info.changes,
    lastInsertRowid: info.lastInsertRowid,
  };
}

async function initDatabase() {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl || process.env.PGHOST) {
    activeDriver = "postgresql";
    pgPool = new Pool({
      connectionString: databaseUrl || undefined,
      ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : false,
    });
    await pgPool.query("SELECT 1");
    const schemaPath = path.join(__dirname, "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await pgPool.query(schemaSql);
    return { driver: activeDriver };
  }

  activeDriver = "sqlite";
  const dataDir = path.join(__dirname, "..", "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "luxe_jewels.db");
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec(SQLITE_SCHEMA);
  return { driver: activeDriver, dbPath };
}

async function query(sql, params = []) {
  if (activeDriver === "postgresql") {
    return pgPool.query(sql, params);
  }
  return runSqliteQuery(sqliteDb, sql, params);
}

async function withTransaction(callback) {
  if (activeDriver === "postgresql") {
    const client = await pgPool.connect();
    try {
      await client.query("BEGIN");
      const result = await callback({
        query: (sql, params = []) => client.query(sql, params),
      });
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  sqliteDb.exec("BEGIN");
  try {
    const result = await callback({
      query: async (sql, params = []) => runSqliteQuery(sqliteDb, sql, params),
    });
    sqliteDb.exec("COMMIT");
    return result;
  } catch (err) {
    sqliteDb.exec("ROLLBACK");
    throw err;
  }
}

async function checkHealth() {
  await query("SELECT 1 AS ok");
  return { driver: activeDriver, connected: true };
}

function getDriver() {
  return activeDriver;
}

module.exports = {
  initDatabase,
  query,
  withTransaction,
  checkHealth,
  getDriver,
};
