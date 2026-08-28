import { and, desc, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { plans, users, payments } from "@/db/schema";

export const DIAS_MS = 86_400_000;

export function renovarVencimiento(vencimientoActual: number | null, duracionDias: number): number {
  const now = Date.now();
  const base = vencimientoActual !== null && vencimientoActual > now ? vencimientoActual : now;
  return base + duracionDias * DIAS_MS;
}

export function recaudacionMes(): number {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const rows = db
    .select({ amountCents: payments.amountCents })
    .from(payments)
    .where(gt(payments.createdAt, monthStart))
    .all();
  return rows.reduce((sum, r) => sum + r.amountCents, 0);
}

export function morosos() {
  const now = Date.now();
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      planId: users.planId,
      planName: plans.name,
      planExpiresAt: users.planExpiresAt,
    })
    .from(users)
    .leftJoin(plans, eq(users.planId, plans.id))
    .where(and(eq(users.role, "socio"), lt(users.planExpiresAt, now), gt(users.planExpiresAt, 0)))
    .orderBy(users.planExpiresAt)
    .all();
}

export function historialPagos(limite = 10, offset = 0) {
  return db
    .select({
      id: payments.id,
      monto: payments.amountCents,
      method: payments.method,
      planName: plans.name,
      socioName: users.name,
      paidUntil: payments.paidUntil,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .leftJoin(users, eq(payments.userId, users.id))
    .leftJoin(plans, eq(payments.planId, plans.id))
    .orderBy(desc(payments.createdAt))
    .limit(limite)
    .offset(offset)
    .all();
}
