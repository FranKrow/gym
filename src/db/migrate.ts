import fs from "node:fs";
import path from "node:path";
import type { Database } from "better-sqlite3";

const DRIZZLE_DIR = () => path.join(process.cwd(), "drizzle");

const MIGRATIONS_TABLE = `
CREATE TABLE IF NOT EXISTS drizzle_migrations (
  id integer PRIMARY KEY AUTOINCREMENT,
  filename text NOT NULL UNIQUE,
  applied_at integer NOT NULL
)
`;

export function migrate(sqlite: Database) {
  const dir = DRIZZLE_DIR();
  if (!fs.existsSync(dir)) {
    throw new Error(
      `No se encontró el directorio de migraciones: ${dir}. ` +
        "El runner requiere los .sql generados por drizzle-kit.",
    );
  }

  const files = fs
    .readdirSync(path.join(process.cwd(), "drizzle"))
    .filter((f) => f.endsWith(".sql"))
    .sort();

  sqlite.exec(MIGRATIONS_TABLE);
  const appliedRows = sqlite
    .prepare("SELECT filename FROM drizzle_migrations")
    .all() as { filename: string }[];
  const applied = new Set(appliedRows.map((r) => r.filename));

  // BD creada por el bootstrap viejo (antes de los runners): ya tiene `users`
  // pero nunca se registró la migración 0000. Marcarla como aplicada evita que
  // `CREATE TABLE users` falle en una BD existente con el mismo DDL.
  if (applied.size === 0) {
    const usersTable = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'")
      .get();
    const zero = files.find((f) => f.startsWith("0000_"));
    if (usersTable && zero) {
      sqlite
        .prepare("INSERT INTO drizzle_migrations (filename, applied_at) VALUES (?, ?)")
        .run(zero, Date.now());
      applied.add(zero);
      console.log(`[db] users ya existía: ${zero} marcada como aplicada`);
    }
  }

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(process.cwd(), "drizzle", file), "utf8");
    sqlite.exec("BEGIN");
    try {
      sqlite.exec(sql);
      sqlite
        .prepare("INSERT INTO drizzle_migrations (filename, applied_at) VALUES (?, ?)")
        .run(file, Date.now());
      sqlite.exec("COMMIT");
    } catch (error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
    console.log(`[db] Migración aplicada: ${file}`);
  }
}