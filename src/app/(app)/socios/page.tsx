import Link from "next/link";
import { and, eq, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { plans, users } from "@/db/schema";
import { ErrorBanner } from "@/components/error-banner";
import { EstadoBadge } from "@/components/estado-badge";
import { PlanSelect } from "@/components/plan-select";
import { requireRole } from "@/lib/auth-guards";
import { formatDate } from "@/lib/format";
import { socioSearchSchema } from "@/lib/schemas";
import { estadoSocio } from "@/lib/socios";
import { createSocio } from "./actions";

export default async function SociosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; error?: string; crear?: string }>;
}) {
  const user = await requireRole("admin", "recepcion");
  const { q, error, crear } = await searchParams;
  const esAdmin = user.role === "admin";

  const parsed = socioSearchSchema.safeParse({ q });
  const query = parsed.success ? parsed.data.q : "";

  const qLower = query.toLowerCase();
  const filtro = query
    ? or(
        like(sql`lower(${users.name})`, `%${qLower}%`),
        like(sql`lower(${users.email})`, `%${qLower}%`),
        like(sql`lower(${users.phone})`, `%${qLower}%`),
      )
    : undefined;

  const socios = db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      planId: users.planId,
      planName: plans.name,
      planExpiresAt: users.planExpiresAt,
    })
    .from(users)
    .leftJoin(plans, eq(users.planId, plans.id))
    .where(and(eq(users.role, "socio"), filtro))
    .orderBy(users.name)
    .all();

  const planes = db.select().from(plans).orderBy(plans.name).all();

  const mostrarForm = esAdmin && crear === "1";
  const inputClass =
    "mt-1 w-full border border-gris px-3 py-2 text-sm outline-none focus:border-naranja";

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl font-bold uppercase">Socios</h1>
        {esAdmin && !mostrarForm ? (
          <Link
            href="/socios?crear=1"
            className="bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
          >
            Nuevo socio
          </Link>
        ) : null}
      </div>

      <ErrorBanner code={error} />

      {mostrarForm ? (
        <section className="mt-6 border border-gris bg-blanco p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase">Nuevo socio</h2>
            <Link href="/socios" className="text-sm underline hover:text-naranja">
              Cancelar
            </Link>
          </div>
          <form action={createSocio} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="name" className="text-sm font-medium">
                Nombre
              </label>
              <input id="name" name="name" required maxLength={120} className={inputClass} />
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input id="email" name="email" type="email" required className={inputClass} />
            </div>
            <div>
              <label htmlFor="phone" className="text-sm font-medium">
                Teléfono
              </label>
              <input id="phone" name="phone" maxLength={20} className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className="text-sm font-medium">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={100}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="planId" className="text-sm font-medium">
                Plan
              </label>
              <PlanSelect plans={planes} includeEmpty />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
              >
                Crear socio
              </button>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="notes" className="text-sm font-medium">
                Notas
              </label>
              <textarea id="notes" name="notes" maxLength={500} rows={2} className={inputClass} />
            </div>
          </form>
        </section>
      ) : null}

      <form action="/socios" method="get" className="mt-6 flex max-w-md gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Buscar por nombre, email o teléfono"
          className={`${inputClass} mt-0 flex-1`}
        />
        <button
          type="submit"
          className="border border-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:bg-carbon hover:text-blanco"
        >
          Buscar
        </button>
      </form>

      <section className="mt-4 overflow-x-auto border border-gris bg-blanco">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-gris bg-hormigon">
            <tr>
              <th className="px-4 py-2 font-medium">Nombre</th>
              <th className="px-4 py-2 font-medium">Email</th>
              <th className="px-4 py-2 font-medium">Teléfono</th>
              <th className="px-4 py-2 font-medium">Plan</th>
              <th className="px-4 py-2 font-medium">Vencimiento</th>
              <th className="px-4 py-2 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {socios.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-gris">
                  {query
                    ? "No hay resultados para la búsqueda."
                    : "Todavía no hay socios cargados."}
                </td>
              </tr>
            ) : (
              socios.map((s) => (
                <tr key={s.id} className="border-b border-gris/50 last:border-0">
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/socios/${s.id}`}
                      className="font-medium underline-offset-2 hover:text-naranja hover:underline"
                    >
                      {s.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">{s.email}</td>
                  <td className="px-4 py-2.5">{s.phone ?? "—"}</td>
                  <td className="px-4 py-2.5">{s.planName ?? "—"}</td>
                  <td className="px-4 py-2.5">
                    {s.planExpiresAt !== null ? formatDate(s.planExpiresAt) : "—"}
                  </td>
                  <td className="px-4 py-2.5">
                    <EstadoBadge estado={estadoSocio(s.planExpiresAt)} />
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