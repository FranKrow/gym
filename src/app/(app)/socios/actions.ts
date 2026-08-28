"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bodyMetrics, plans, users } from "@/db/schema";
import { requireRole } from "@/lib/auth-guards";
import {
  limpiarMedicion,
  medicionSchema,
  normalizeFields,
  resetPasswordSchema,
  socioCreateSchema,
  socioEditSchema,
} from "@/lib/schemas";
import { vencimientoDesdeHoy } from "@/lib/socios";

function errorUrl(path: string, code = "1"): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}error=${code}`;
}

function readFields(formData: FormData) {
  return {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    notes: formData.get("notes"),
    planId: formData.get("planId"),
  };
}

export async function createSocio(formData: FormData) {
  await requireRole("admin");
  const parsed = socioCreateSchema.safeParse(
    normalizeFields({ ...readFields(formData), password: formData.get("password") }),
  );
  if (!parsed.success) return redirect(errorUrl("/socios?crear=1"));

  const email = parsed.data.email.toLowerCase();
  const existing = db.select().from(users).where(eq(users.email, email)).get();
  if (existing) return redirect(errorUrl("/socios?crear=1", "email-duplicado"));

  let planId: number | null = null;
  let planExpiresAt: number | null = null;
  if (parsed.data.planId) {
    const plan = db.select().from(plans).where(eq(plans.id, parsed.data.planId)).get();
    if (!plan) return redirect(errorUrl("/socios?crear=1"));
    planId = plan.id;
    planExpiresAt = vencimientoDesdeHoy(plan.durationDays);
  }

  const now = Date.now();
  db.insert(users)
    .values({
      name: parsed.data.name,
      email,
      passwordHash: bcrypt.hashSync(parsed.data.password, 10),
      role: "socio",
      phone: parsed.data.phone,
      notes: parsed.data.notes,
      planId,
      planExpiresAt,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  revalidatePath("/socios");
  revalidatePath("/");
  redirect("/socios");
}

export async function updateSocio(formData: FormData) {
  await requireRole("admin");
  const id = Number(formData.get("id"));
  const parsed = socioEditSchema.safeParse(normalizeFields(readFields(formData)));
  if (!Number.isInteger(id) || id <= 0) return redirect(errorUrl("/socios"));
  if (!parsed.success) return redirect(errorUrl(`/socios/${id}`));

  const existing = db.select().from(users).where(eq(users.id, id)).get();
  if (!existing) return redirect(errorUrl("/socios"));

  const email = parsed.data.email.toLowerCase();
  const emailInUse = db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .all()
    .some((u) => u.id !== id);
  if (emailInUse) return redirect(errorUrl(`/socios/${id}`, "email-duplicado"));

  // Si llega planId, recalculamos el vencimiento desde hoy con la duración del
  // plan (cambio de plan o renovación). Si no llega, se conserva el actual.
  let planId = existing.planId;
  let planExpiresAt = existing.planExpiresAt;
  if (parsed.data.planId) {
    const plan = db.select().from(plans).where(eq(plans.id, parsed.data.planId)).get();
    if (!plan) return redirect(errorUrl(`/socios/${id}`));
    planId = plan.id;
    planExpiresAt = vencimientoDesdeHoy(plan.durationDays);
  }

  db.update(users)
    .set({
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      notes: parsed.data.notes,
      planId,
      planExpiresAt,
      updatedAt: Date.now(),
    })
    .where(eq(users.id, id))
    .run();

  revalidatePath("/socios", "layout");
  revalidatePath("/");
  redirect(`/socios/${id}`);
}

export async function resetPassword(formData: FormData) {
  await requireRole("admin");
  const id = Number(formData.get("id"));
  const parsed = resetPasswordSchema.safeParse({ password: formData.get("password") });
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) return redirect(errorUrl("/socios"));

  db.update(users)
    .set({ passwordHash: bcrypt.hashSync(parsed.data.password, 10), updatedAt: Date.now() })
    .where(eq(users.id, id))
    .run();

  revalidatePath(`/socios/${id}`);
  redirect(`/socios/${id}`);
}

export async function registrarMedicion(formData: FormData) {
  await requireRole("admin", "recepcion");
  const raw = limpiarMedicion(Object.fromEntries(formData));
  const parsed = medicionSchema.safeParse({ ...raw, userId: raw.userId ?? NaN });
  if (!parsed.success) return redirect(errorUrl("/socios"));

  const { userId, measuredAt: ma, ...rest } = parsed.data;
  const measuredAt = ma ?? Date.now();

  db.insert(bodyMetrics)
    .values({ userId, measuredAt, ...rest })
    .run();

  revalidatePath(`/socios/${userId}`);
  revalidatePath("/mi-cuenta");
  redirect(`/socios/${userId}`);
}