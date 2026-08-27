import { redirect } from "next/navigation";
import { and, count, eq, gt, isNull, lt } from "drizzle-orm";
import { db } from "@/db";
import { plans, users } from "@/db/schema";
import { requireAuth } from "@/lib/auth-guards";

function dashboardStats() {
  const now = Date.now();
  const activos =
    db
      .select({ c: count() })
      .from(users)
      .where(and(eq(users.role, "socio"), gt(users.planExpiresAt, now)))
      .get()?.c ?? 0;
  const vencidos =
    db
      .select({ c: count() })
      .from(users)
      .where(and(eq(users.role, "socio"), lt(users.planExpiresAt, now)))
      .get()?.c ?? 0;
  const sinPlan =
    db
      .select({ c: count() })
      .from(users)
      .where(and(eq(users.role, "socio"), isNull(users.planExpiresAt)))
      .get()?.c ?? 0;
  const planesActivos = db.select({ c: count() }).from(plans).get()?.c ?? 0;

  return [
    { label: "Socios activos", valor: activos },
    { label: "Socios vencidos", valor: vencidos },
    { label: "Sin plan", valor: sinPlan },
    { label: "Planes activos", valor: planesActivos },
  ];
}

export default async function InicioPage() {
  const user = await requireAuth();
  if (user.role === "socio") redirect("/mi-cuenta");

  const stats = dashboardStats();

  return (
    <>
      <h1 className="font-display text-4xl font-bold uppercase">Inicio</h1>
      <p className="mt-1 text-gris">Hola, {user.name}.</p>
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-gris bg-blanco p-5">
            <p className="text-sm text-gris">{s.label}</p>
            <p className="font-display mt-3 text-4xl font-bold text-carbon">{s.valor}</p>
          </div>
        ))}
      </section>
    </>
  );
}