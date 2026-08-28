"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, plans, users } from "@/db/schema";
import { requireRole } from "@/lib/auth-guards";
import { renovarVencimiento } from "@/lib/pagos";
import { registrarPagoSchema } from "@/lib/schemas";

function errorUrl(path: string, code = "1"): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}error=${code}`;
}

function originUrl(origin: string, code = "1"): string {
  return errorUrl(origin, code);
}

export async function registrarPago(formData: FormData) {
  await requireRole("admin", "recepcion");

  const okRaw = formData.get("ok");
  const ok =
    typeof okRaw === "string" && /^\/socios\/\d+$/.test(okRaw) ? okRaw : "/pagos";

  const montoRaw = formData.get("monto");
  const monto =
    typeof montoRaw === "string" && montoRaw.trim() !== ""
      ? Math.round(Number(montoRaw) * 100)
      : undefined;

  const parsed = registrarPagoSchema.safeParse({
    userId: formData.get("userId"),
    planId: formData.get("planId"),
    monto,
    method: formData.get("method"),
  });
  if (!parsed.success) return redirect(originUrl(ok));

  const socio = db
    .select()
    .from(users)
    .where(and(eq(users.id, parsed.data.userId), eq(users.role, "socio")))
    .get();
  if (!socio) return redirect(originUrl(ok, "socio-invalido"));

  const plan = db.select().from(plans).where(eq(plans.id, parsed.data.planId)).get();
  if (!plan) return redirect(originUrl(ok, "plan-invalido"));

  const now = Date.now();
  const paidUntil = renovarVencimiento(socio.planExpiresAt, plan.durationDays);
  const amountCents = parsed.data.monto ?? plan.priceCents;

  db.insert(payments)
    .values({
      userId: socio.id,
      amountCents,
      method: parsed.data.method,
      planId: plan.id,
      paidUntil,
      createdAt: now,
    })
    .run();

  db.update(users)
    .set({ planId: plan.id, planExpiresAt: paidUntil, updatedAt: now })
    .where(eq(users.id, socio.id))
    .run();

  revalidatePath("/pagos");
  revalidatePath("/");
  revalidatePath("/socios");
  revalidatePath(`/socios/${socio.id}`);
  revalidatePath("/mi-cuenta");

  redirect(ok);
}
