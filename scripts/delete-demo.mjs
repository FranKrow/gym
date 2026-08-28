import Database from "better-sqlite3";

const dbPath = process.env.DB_PATH || "./data/gym.db";
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const demoEmails = db.prepare("SELECT id FROM users WHERE email LIKE 'gym%@gym.dafc.dev'").all();
const ids = demoEmails.map(r => r.id);

if (ids.length === 0) {
  console.log("No hay datos demo para borrar.");
  db.close();
  process.exit(0);
}

const placeholders = ids.map(() => "?").join(",");

try {
  db.exec("BEGIN");

  const metricsDeleted = db.prepare(`DELETE FROM body_metrics WHERE user_id IN (${placeholders})`).run(...ids);
  const paymentsDeleted = db.prepare(`DELETE FROM payments WHERE user_id IN (${placeholders})`).run(...ids);
  const usersDeleted = db.prepare(`DELETE FROM users WHERE id IN (${placeholders})`).run(...ids);
  const plansDeleted = db.prepare("DELETE FROM plans WHERE name LIKE 'Demo %'").run();

  db.exec("COMMIT");

  console.log(`Mediciones borradas: ${metricsDeleted.changes}`);
  console.log(`Pagos borrados: ${paymentsDeleted.changes}`);
  console.log(`Usuarios borrados: ${usersDeleted.changes}`);
  console.log(`Planes borrados: ${plansDeleted.changes}`);
  console.log("Borrado demo completado.");
} catch (e) {
  db.exec("ROLLBACK");
  console.error("Error borrando demo:", e.message);
  throw e;
} finally {
  db.close();
}
