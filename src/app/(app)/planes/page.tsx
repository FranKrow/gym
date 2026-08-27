import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { plans, users } from "@/db/schema";
import { ErrorBanner } from "@/components/error-banner";
import { requireRole } from "@/lib/auth-guards";
import { formatDuration, formatMoney } from "@/lib/format";
import { createPlan, deletePlan, updatePlan } from "./actions";

export default async function PlanesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; editar?: string }>;
}) {
  await requireRole("admin");
  const { error, editar } = await searchParams;

  const all = db.select().from(plans).orderBy(plans.name).all();
  const counts = db
    .select({ planId: users.planId, total: count() })
    .from(users)
    .where(eq(users.role, "socio"))
    .groupBy(users.planId)
    .all();
  const sociosPorPlan = new Map(counts.map((c) => [c.planId, c.total]));

  const editarId = editar ? Number(editar) : NaN;
  const editPlan = Number.isInteger(editarId) ? all.find((p) => p.id === editarId) : undefined;

  const inputClass =
    "mt-1 w-full border border-gris px-3 py-2 text-sm outline-none focus:border-naranja";

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl font-bold uppercase">Planes</h1>
        {editPlan ? (
          <Link
            href="/planes"
            className="border border-carbon px-4 py-1.5 text-sm hover:bg-carbon hover:text-blanco"
          >
            Cancelar edición
          </Link>
        ) : null}
      </div>

      <ErrorBanner code={error} />

      <section className="mt-6 border border-gris bg-blanco p-5">
        <h2 className="font-display text-xl font-bold uppercase">
          {editPlan ? "Editar plan" : "Crear plan"}
        </h2>
        <form
          action={editPlan ? updatePlan : createPlan}
          className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {editPlan ? <input type="hidden" name="id" value={editPlan.id} /> : null}
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Nombre
            </label>
            <input
              id="name"
              name="name"
              required
              maxLength={80}
              defaultValue={editPlan?.name ?? ""}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="price_cents" className="text-sm font-medium">
              Precio (pesos)
            </label>
            <input
              id="price_cents"
              name="price_cents"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={editPlan ? (editPlan.priceCents / 100).toFixed(0) : ""}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="duration_days" className="text-sm font-medium">
              Duración (días)
            </label>
            <input
              id="duration_days"
              name="duration_days"
              type="number"
              min={1}
              max={3660}
              step={1}
              required
              defaultValue={editPlan?.durationDays ?? ""}
              className={inputClass}
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
            >
              {editPlan ? "Guardar" : "Crear plan"}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-8 overflow-x-auto border border-gris bg-blanco">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-gris bg-hormigon">
            <tr>
              <th className="px-4 py-2 font-medium">Nombre</th>
              <th className="px-4 py-2 font-medium">Precio</th>
              <th className="px-4 py-2 font-medium">Duración</th>
              <th className="px-4 py-2 font-medium">Socios</th>
              <th className="px-4 py-2 font-medium" />
            </tr>
          </thead>
          <tbody>
            {all.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-gris">
                  Todavía no hay planes: creá el primero.
                </td>
              </tr>
            ) : (
              all.map((p) => (
                <tr key={p.id} className="border-b border-gris/50 last:border-0">
                  <td className="px-4 py-2.5 font-medium">{p.name}</td>
                  <td className="px-4 py-2.5">{formatMoney(p.priceCents)}</td>
                  <td className="px-4 py-2.5">{formatDuration(p.durationDays)}</td>
                  <td className="px-4 py-2.5">{sociosPorPlan.get(p.id) ?? 0}</td>
                  <td className="flex gap-3 px-4 py-2.5">
                    <Link href={`/planes?editar=${p.id}`} className="underline hover:text-naranja">
                      Editar
                    </Link>
                    <form action={deletePlan}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="text-naranja underline">
                        Eliminar
                      </button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}