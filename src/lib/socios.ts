export type EstadoSocio = "sin_plan" | "activo" | "vencido";

const DAY_MS = 86_400_000;

export function estadoSocio(planExpiresAt: number | null): EstadoSocio {
  if (planExpiresAt === null) return "sin_plan";
  return planExpiresAt > Date.now() ? "activo" : "vencido";
}

export function vencimientoDesdeHoy(durationDays: number): number {
  return Date.now() + durationDays * DAY_MS;
}