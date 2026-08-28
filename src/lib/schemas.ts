import { z } from "zod";

function optionalText(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return t === "" ? undefined : t;
}

function optionalInt(v: unknown): number | undefined {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

export function normalizeFields(data: Record<string, unknown>) {
  return {
    ...data,
    phone: optionalText(data.phone),
    notes: optionalText(data.notes),
    planId: optionalInt(data.planId),
  };
}

export const loginSchema = z.object({
  email: z.email("Email inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const adminEnvSchema = z.object({
  ADMIN_EMAIL: z.email("ADMIN_EMAIL inválido"),
  ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD debe tener al menos 8 caracteres"),
});

export const planSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(80, "Máximo 80 caracteres"),
  priceCents: z.coerce.number().int("Precio inválido").min(0, "El precio no puede ser negativo"),
  durationDays: z.coerce
    .number()
    .int("Duración inválida")
    .min(1, "La duración debe ser de al menos 1 día")
    .max(3660, "La duración no puede superar 3660 días"),
});

export const socioCreateSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(120, "Máximo 120 caracteres"),
  email: z.email("Email inválido"),
  phone: z.string().max(20, "Máximo 20 caracteres").optional(),
  notes: z.string().max(500, "Máximo 500 caracteres").optional(),
  password: z.string().min(8, "Mínimo 8 caracteres").max(100, "Máximo 100 caracteres"),
  planId: z.number().int().positive().optional(),
});

export const socioEditSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(120, "Máximo 120 caracteres"),
  email: z.email("Email inválido"),
  phone: z.string().max(20, "Máximo 20 caracteres").optional(),
  notes: z.string().max(500, "Máximo 500 caracteres").optional(),
  planId: z.number().int().positive().optional(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Mínimo 8 caracteres").max(100, "Máximo 100 caracteres"),
});

export const socioSearchSchema = z.object({
  q: z.string().trim().max(80, "Máximo 80 caracteres").default(""),
});

export const registrarPagoSchema = z.object({
  userId: z.coerce.number().int().positive(),
  planId: z.coerce.number().int().positive(),
  monto: z.coerce.number().min(0).optional(),
  method: z.enum(["efectivo", "transferencia"]),
});

export const medicionSchema = z.object({
  userId: z.coerce.number().int().positive(),
  measuredAt: z.coerce.number().int().positive().optional(),
  alturaCm: z.coerce.number().min(30).max(250).optional(),
  pesoKg: z.coerce.number().min(15).max(400).optional(),
  grasaPct: z.coerce.number().min(0).max(90).optional(),
  cinturaCm: z.coerce.number().min(10).max(300).optional(),
  musculoPct: z.coerce.number().min(0).max(90).optional(),
  notas: z.string().max(500).optional(),
});

export function limpiarMedicion(raw: Record<string, unknown>) {
  const num = (v: unknown): number | undefined => {
    if (typeof v !== "string" || v.trim() === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  return {
    userId: num(raw.userId) ?? undefined,
    measuredAt:
      typeof raw.measuredAt === "string" && raw.measuredAt.trim() !== ""
        ? new Date(raw.measuredAt + "T12:00:00").getTime() || undefined
        : undefined,
    alturaCm: num(raw.alturaCm),
    pesoKg: num(raw.pesoKg),
    grasaPct: num(raw.grasaPct),
    cinturaCm: num(raw.cinturaCm),
    musculoPct: num(raw.musculoPct),
    notas:
      typeof raw.notas === "string" && raw.notas.trim() !== ""
        ? raw.notas.trim()
        : undefined,
  };
}

export type LoginInput = z.infer<typeof loginSchema>;
export type PlanInput = z.infer<typeof planSchema>;
export type SocioCreateInput = z.infer<typeof socioCreateSchema>;
export type SocioEditInput = z.infer<typeof socioEditSchema>;
export type RegistrarPagoInput = z.infer<typeof registrarPagoSchema>;
export type MedicionInput = z.infer<typeof medicionSchema>;