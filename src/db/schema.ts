import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const plans = sqliteTable("plans", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  priceCents: integer("price_cents").notNull(),
  durationDays: integer("duration_days").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "recepcion", "socio"] })
    .notNull()
    .default("socio"),
  phone: text("phone"),
  notes: text("notes"),
  planId: integer("plan_id").references(() => plans.id),
  planExpiresAt: integer("plan_expires_at"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const payments = sqliteTable("payments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  amountCents: integer("amount_cents").notNull(),
  method: text("method", { enum: ["efectivo", "transferencia"] }).notNull(),
  planId: integer("plan_id").references(() => plans.id),
  paidUntil: integer("paid_until").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const bodyMetrics = sqliteTable("body_metrics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  measuredAt: integer("measured_at").notNull(),
  alturaCm: real("altura_cm"),
  pesoKg: real("peso_kg"),
  grasaPct: real("grasa_pct"),
  cinturaCm: real("cintura_cm"),
  musculoPct: real("musculo_pct"),
  notas: text("notas"),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Plan = typeof plans.$inferSelect;
export type NewPlan = typeof plans.$inferInsert;
export type Role = User["role"];
export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type BodyMetric = typeof bodyMetrics.$inferSelect;
export type NewBodyMetric = typeof bodyMetrics.$inferInsert;