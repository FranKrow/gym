import Database from "better-sqlite3";
import bcrypt from "bcryptjs";

const dbPath = process.env.DB_PATH || "./data/gym.db";
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const now = Date.now();
const day = 86400000;
const today = new Date();
const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

const exists = db.prepare("SELECT 1 FROM users WHERE email = ?").get("gym1@gym.dafc.dev");
if (exists) {
  console.log("Ya existe el seed demo (gym1@gym.dafc.dev). Corré node scripts/delete-demo.mjs primero si querés regenerar.");
  db.close();
  process.exit(1);
}

const pass = bcrypt.hashSync("password!", 10);

const planRows = [
  { name: "Demo mensual", price_cents: 30000, duration_days: 30 },
  { name: "Demo trimestral", price_cents: 84000, duration_days: 90 },
  { name: "Demo anual", price_cents: 300000, duration_days: 365 },
];

const insertPlan = db.prepare("INSERT INTO plans (name, price_cents, duration_days, created_at, updated_at) VALUES (?, ?, ?, ?, ?)");
const insertUser = db.prepare("INSERT INTO users (name, email, password_hash, role, phone, notes, plan_id, plan_expires_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
const insertPayment = db.prepare("INSERT INTO payments (user_id, amount_cents, method, plan_id, paid_until, created_at) VALUES (?, ?, ?, ?, ?, ?)");
const insertMetric = db.prepare("INSERT INTO body_metrics (user_id, measured_at, altura_cm, peso_kg, grasa_pct, cintura_cm, musculo_pct, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

function randPhone(i) {
  const n = String(10 + i).padStart(2, "0");
  return `11-5555-00${n}`;
}

try {
  db.exec("BEGIN");

  const planIds = [];
  for (const p of planRows) {
    const r = insertPlan.run(p.name, p.price_cents, p.duration_days, now, now);
    planIds.push({ id: r.lastInsertRowid, ...p });
  }

  const planMonthly = planIds[0];
  const planQuarterly = planIds[1];
  const planYearly = planIds[2];

  const socioDefs = [
    { i: 1, status: "active", plan: planMonthly, daysAgo: 10 },
    { i: 2, status: "active", plan: planMonthly, daysAgo: 5 },
    { i: 3, status: "active", plan: planQuarterly, daysAgo: 15 },
    { i: 4, status: "active", plan: planYearly, daysAgo: 30 },
    { i: 5, status: "expired", plan: planMonthly, daysAgo: -10 },
    { i: 6, status: "expired", plan: planQuarterly, daysAgo: -20 },
    { i: 7, status: "expired", plan: planYearly, daysAgo: -35 },
    { i: 8, status: "none", plan: null, daysAgo: null },
    { i: 9, status: "none", plan: null, daysAgo: null },
    { i: 10, status: "none", plan: null, daysAgo: null },
  ];

  const userIds = [];
  for (const s of socioDefs) {
    let planId = null;
    let expiresAt = null;
    if (s.status === "active") {
      planId = s.plan.id;
      expiresAt = todayStart + s.plan.duration_days * day;
    } else if (s.status === "expired") {
      planId = s.plan.id;
      expiresAt = todayStart + s.daysAgo * day;
    }
    const r = insertUser.run(
      `Demo Socio ${s.i}`,
      `gym${s.i}@gym.dafc.dev`,
      pass,
      "socio",
      randPhone(s.i),
      null,
      planId,
      expiresAt,
      now,
      now
    );
    userIds.push({ id: r.lastInsertRowid, ...s });
  }

  let paymentCount = 0;
  for (const u of userIds) {
    if (!u.plan) continue;

    if (u.status === "active") {
      const paidUntilOld = todayStart - 60 * day;
      const createdAtOld = todayStart - 70 * day;
      const method1 = u.i % 2 === 0 ? "transferencia" : "efectivo";
      insertPayment.run(u.id, u.plan.price_cents, method1, u.plan.id, paidUntilOld, createdAtOld);
      paymentCount++;

      const paidUntilRecent = todayStart + (u.plan.duration_days - 5) * day;
      const createdAtRecent = todayStart - 3 * day;
      const method2 = u.i % 2 === 0 ? "efectivo" : "transferencia";
      insertPayment.run(u.id, u.plan.price_cents, method2, u.plan.id, paidUntilRecent, createdAtRecent);
      paymentCount++;
    } else if (u.status === "expired") {
      const paidUntil = todayStart + u.daysAgo * day;
      const createdAt = todayStart + (u.daysAgo - 10) * day;
      const method = u.i % 2 === 0 ? "efectivo" : "transferencia";
      insertPayment.run(u.id, u.plan.price_cents, method, u.plan.id, paidUntil, createdAt);
      paymentCount++;
    }
  }

  let metricCount = 0;
  const metricNotas = [
    "Inicio de plan", "Bajó 2kg", "Buena progresión", "Medición control",
    "Primera medición", "Seguimiento mensual", "Reducción de grasa",
    "Aumento de masa muscular", null, null,
  ];
  for (const u of userIds) {
    const count = 2 + Math.floor((u.i * 7) % 3);
    const basePeso = 55 + (u.i * 4) % 40;
    const baseAltura = 155 + (u.i * 3) % 35;
    const baseGrasa = 12 + (u.i * 2) % 18;
    const baseCintura = 70 + (u.i * 5) % 35;
    const baseMusculo = 30 + (u.i * 3) % 18;

    for (let j = 0; j < count; j++) {
      const dayOffset = 120 - j * Math.floor(120 / count);
      const measuredAt = todayStart + dayOffset * day;
      const peso = basePeso - j * 0.5 + (j * 0.3);
      const grasa = baseGrasa - j * 0.8;
      const cintura = baseCintura - j * 1.2;
      const musculo = baseMusculo + j * 0.5;

      const notas = metricNotas[(u.i + j) % metricNotas.length];
      const someNull = (u.i + j) % 5 === 0;

      insertMetric.run(
        u.id,
        measuredAt,
        someNull ? null : baseAltura,
        peso,
        someNull ? null : grasa,
        cintura,
        someNull ? null : musculo,
        notas
      );
      metricCount++;
    }
  }

  db.exec("COMMIT");

  console.log(`Planes creados: ${planIds.length}`);
  console.log(`Socios creados: ${userIds.length}`);
  console.log(`Pagos insertados: ${paymentCount}`);
  console.log(`Mediciones insertadas: ${metricCount}`);
  console.log("Seed demo completado.");
} catch (e) {
  db.exec("ROLLBACK");
  console.error("Error en seed demo:", e.message);
  throw e;
} finally {
  db.close();
}
