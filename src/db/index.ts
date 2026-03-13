import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const usePostgres = !!process.env.DATABASE_URL;

let pool: Pool | null = null;
let sqliteDb: any = null;

// Convert SQLite ? parameters to Postgres $1, $2, etc.
function convertQuery(sql: string) {
  if (!usePostgres) return sql;
  let i = 1;
  return sql.replace(/\?/g, () => `$${i++}`);
}

export async function initDB() {
  if (usePostgres) {
    if (!pool) {
      console.log('Using PostgreSQL database (Supabase/Vercel)');
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
      });
    }
  } else {
    if (!sqliteDb) {
      console.log('Using local SQLite database');
      const moduleName = 'better-sqlite3';
      const Database = (await import(/* @vite-ignore */ moduleName)).default;
      sqliteDb = new Database('localbiz.db');
    }
  }

  if (usePostgres && pool) {
    // Initialize Postgres tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS invitations (
        id TEXT PRIMARY KEY,
        token TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        used INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        website TEXT,
        address TEXT,
        rating REAL,
        reviews INTEGER,
        health_score TEXT,
        missing_features TEXT,
        is_paying_ads INTEGER,
        social_media TEXT,
        competitor_gap TEXT,
        status TEXT DEFAULT 'New',
        saved_at BIGINT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS access_requests (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        name TEXT,
        business_name TEXT,
        message TEXT,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } else if (sqliteDb) {
    // Initialize SQLite tables
    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `);

    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS invitations (
        id TEXT PRIMARY KEY,
        token TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        used INTEGER DEFAULT 0,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `);

    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        website TEXT,
        address TEXT,
        rating REAL,
        reviews INTEGER,
        health_score TEXT,
        missing_features TEXT,
        is_paying_ads INTEGER,
        social_media TEXT,
        competitor_gap TEXT,
        status TEXT DEFAULT 'New',
        saved_at INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS access_requests (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        name TEXT,
        business_name TEXT,
        message TEXT,
        status TEXT DEFAULT 'pending',
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `);
  }
}

export const db = {
  async get(sql: string, ...params: any[]) {
    if (usePostgres && pool) {
      const res = await pool.query(convertQuery(sql), params);
      return res.rows[0];
    } else if (sqliteDb) {
      return sqliteDb.prepare(sql).get(...params);
    }
  },
  async all(sql: string, ...params: any[]) {
    if (usePostgres && pool) {
      const res = await pool.query(convertQuery(sql), params);
      return res.rows;
    } else if (sqliteDb) {
      return sqliteDb.prepare(sql).all(...params);
    }
  },
  async run(sql: string, ...params: any[]) {
    if (usePostgres && pool) {
      await pool.query(convertQuery(sql), params);
      return { success: true };
    } else if (sqliteDb) {
      sqliteDb.prepare(sql).run(...params);
      return { success: true };
    }
  }
};
