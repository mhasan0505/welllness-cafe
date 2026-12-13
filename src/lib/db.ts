import mysql, { Pool } from "mysql2/promise";

let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

let warnedPlaceholder = false;

function isPlaceholder(v: string): boolean {
  return /^(your_|change[-_]this|placeholder)/i.test(v.trim());
}

export function isMysqlConfigured(): boolean {
  const url = (process.env.DATABASE_URL || "").trim();
  if (url) {
    if (isPlaceholder(url)) {
      if (!warnedPlaceholder) {
        warnedPlaceholder = true;
        console.warn(
          "[db] DATABASE_URL contains a placeholder value; falling back to local .data/ storage."
        );
      }
      return false;
    }
    return true;
  }

  const host = (process.env.MYSQL_HOST || "").trim();
  const user = (process.env.MYSQL_USER || "").trim();
  const database = (process.env.MYSQL_DATABASE || "").trim();
  const password = process.env.MYSQL_PASSWORD || "";

  if (!host || !user || !database) return false;

  if (
    isPlaceholder(host) ||
    isPlaceholder(user) ||
    isPlaceholder(database) ||
    isPlaceholder(password)
  ) {
    if (!warnedPlaceholder) {
      warnedPlaceholder = true;
      console.warn(
        "[db] MYSQL_* contains placeholder values; falling back to local .data/ storage. Update Hostinger environment variables to enable MySQL."
      );
    }
    return false;
  }

  return true;
}

export function getPool(): Pool {
  if (pool) return pool;

  const url = (process.env.DATABASE_URL || "").trim();
  if (url) {
    pool = mysql.createPool({
      uri: url,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      charset: "utf8mb4",
    });
  } else {
    const user = (process.env.MYSQL_USER || "").trim();
    const database = (process.env.MYSQL_DATABASE || "").trim();
    const password = process.env.MYSQL_PASSWORD || "";

    const ssl =
      process.env.MYSQL_SSL === "true" || process.env.MYSQL_SSL === "1"
        ? { rejectUnauthorized: false }
        : undefined;

    pool = mysql.createPool({
      host: (process.env.MYSQL_HOST || "127.0.0.1").trim(),
      port: Number(process.env.MYSQL_PORT || 3306),
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      charset: "utf8mb4",
      ssl,
    });
  }

  return pool;
}

export async function ensureMysqlSchema(): Promise<Pool> {
  const p = getPool();
  if (!schemaReady) {
    schemaReady = (async () => {
      await p.execute(`
        CREATE TABLE IF NOT EXISTS wc_content (
          id INT PRIMARY KEY,
          data LONGTEXT NOT NULL,
          updated_at VARCHAR(32) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await p.execute(`
        CREATE TABLE IF NOT EXISTS wc_history (
          id VARCHAR(64) PRIMARY KEY,
          published_at VARCHAR(32) NOT NULL,
          note VARCHAR(255) NOT NULL DEFAULT '',
          kb DECIMAL(10,1) NOT NULL DEFAULT 0,
          data LONGTEXT NOT NULL,
          created_at BIGINT NOT NULL,
          INDEX idx_wc_history_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await p.execute(`
        CREATE TABLE IF NOT EXISTS wc_orders (
          id VARCHAR(32) PRIMARY KEY,
          received VARCHAR(32) NOT NULL,
          status VARCHAR(32) NOT NULL DEFAULT 'New',
          name VARCHAR(120) NOT NULL,
          phone VARCHAR(32) NOT NULL,
          need_date VARCHAR(20) NOT NULL,
          method VARCHAR(24) NOT NULL DEFAULT 'Pickup',
          where_text TEXT NOT NULL,
          items TEXT NOT NULL,
          total DECIMAL(12,2) NOT NULL DEFAULT 0,
          message VARCHAR(120) NOT NULL DEFAULT '',
          note TEXT NOT NULL,
          staff TEXT NOT NULL,
          updated VARCHAR(32) NOT NULL,
          created_at BIGINT NOT NULL,
          INDEX idx_wc_orders_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await p.execute(`
        CREATE TABLE IF NOT EXISTS wc_messages (
          id VARCHAR(32) PRIMARY KEY,
          received VARCHAR(32) NOT NULL,
          status VARCHAR(24) NOT NULL DEFAULT 'New',
          name VARCHAR(120) NOT NULL,
          phone VARCHAR(32) NOT NULL DEFAULT '',
          email VARCHAR(160) NOT NULL DEFAULT '',
          topic VARCHAR(64) NOT NULL DEFAULT 'General',
          message TEXT NOT NULL,
          created_at BIGINT NOT NULL,
          INDEX idx_wc_messages_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await p.execute(`
        CREATE TABLE IF NOT EXISTS wc_media (
          id VARCHAR(160) PRIMARY KEY,
          mime VARCHAR(64) NOT NULL,
          data LONGBLOB NOT NULL,
          created_at BIGINT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }

  await schemaReady;
  return p;
}
