"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { plans, users } from "@/db/schema";
import { requireRole } from "@/lib/auth-guards";
import { planSchema } from "@/lib/schemas";

function errorUrl(path: string, code = "1"): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}error=${code}`;
}

function parsePlan(formData: FormData) {
  const price = formData.get("price_cents");
  return planSchema.safeParse({
    name: formData.get("name"),
    priceCents:
      typeof price === "string" && price.trim() !== "" ? Math.round(Number(price) * 100) : NaN,
    durationDays: formData.get("duration_days"),
  });
}

export async function createPlan(formData: FormData) {
  await requireRole("admin");
  const parsed = parsePlan(formData);
  if (!parsed.success) return redirect(errorUrl("/planes"));

  const now = Date.now();
  db.insert(plans)
    .values({ ...parsed.data, createdAt: now, updatedAt: now })
    .run();

  revalidatePath("/planes");
  redirect("/planes");
}

export async function updatePlan(formData: FormData) {
  await requireRole("admin");
  const id = Number(formData.get("id"));
  const parsed = parsePlan(formData);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) return redirect(errorUrl("/planes"));

  // Nota: editar un plan no recalcula los vencimientos de los socios que lo
  // tienen asignado; cada socio conserva su plan_expires_at actual.
  db.update(plans)
    .set({ ...parsed.data, updatedAt: Date.now() })
    .where(eq(plans.id, id))
    .run();

  revalidatePath("/planes");
  redirect("/planes");
}

export async function deletePlan(formData: FormData) {
  await requireRole("admin");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return redirect(errorUrl("/planes"));

  const assigned = db
    .select({ total: count() })
    .from(users)
    .where(and(eq(users.planId, id)))
    .get();
  if (assigned?.total) return redirect(errorUrl("/planes", "plan-en-uso"));

  db.delete(plans).where(eq(plans.id, id)).run();

  revalidatePath("/planes");
  redirect("/planes");
}