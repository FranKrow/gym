import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import { migrate as runMigrations } from "./migrate";

export { schema };

export const migrate = () => runMigrations(sqlite);

function createDb() {
  const dbPath = process.env.DB_PATH ?? "./data/gym.db";
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return { sqlite, db: drizzle(sqlite, { schema }) };
}

type DbInstance = ReturnType<typeof createDb>;

const globalForDb = globalThis as unknown as { __gymDb?: DbInstance };

export const { sqlite, db } = (globalForDb.__gymDb ??= createDb());