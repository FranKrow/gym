import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { plans, users } from "@/db/schema";
import { ErrorBanner } from "@/components/error-banner";
import { EstadoBadge } from "@/components/estado-badge";
import { PlanSelect } from "@/components/plan-select";
import { requireAuth } from "@/lib/auth-guards";
import { formatDate } from "@/lib/format";
import { estadoSocio } from "@/lib/socios";
import { resetPassword, updateSocio } from "../actions";

export default async function SocioPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) notFound();

  const { error } = await searchParams;
  const user = await requireAuth();

  if (user.role === "socio") {
    // Un socio solo puede ver su propia ficha; cualquier otro caso va a su cuenta.
    if (user.id !== id) redirect("/mi-cuenta");
  } else if (user.role !== "admin" && user.role !== "recepcion") {
    redirect("/");
  }
  const esAdmin = user.role === "admin";

  const socio = db.select().from(users).where(eq(users.id, numId)).get();
  if (!socio) notFound();

  const plan = socio.planId
    ? db.select().from(plans).where(eq(plans.id, socio.planId)).get()
    : undefined;
  const estado = estadoSocio(socio.planExpiresAt);
  const planes = db.select().from(plans).orderBy(plans.name).all();

  const inputClass =
    "mt-1 w-full border border-gris px-3 py-2 text-sm outline-none focus:border-naranja";

  return (
    <>
      <h1 className="font-display text-4xl font-bold uppercase">{socio.name}</h1>
      <p className="mt-1 text-gris">Ficha del socio</p>

      <ErrorBanner code={error} />

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="border border-gris bg-blanco p-5">
          <h2 className="font-display text-xl font-bold uppercase">Datos</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            <div>
              <dt className="text-gris">Email</dt>
              <dd>{socio.email}</dd>
            </div>
            <div>
              <dt className="text-gris">Teléfono</dt>
              <dd>{socio.phone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-gris">Plan</dt>
              <dd>{plan?.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-gris">Vencimiento</dt>
              <dd>{socio.planExpiresAt !== null ? formatDate(socio.planExpiresAt) : "—"}</dd>
            </div>
            <div>
              <dt className="text-gris">Estado</dt>
              <dd>
                <EstadoBadge estado={estado} />
              </dd>
            </div>
            {socio.notes ? (
              <div>
                <dt className="text-gris">Notas</dt>
                <dd className="whitespace-pre-wrap">{socio.notes}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        {esAdmin ? (
          <>
            <div className="border border-gris bg-blanco p-5">
              <h2 className="font-display text-xl font-bold uppercase">Editar socio</h2>
              <form action={updateSocio} className="mt-4 grid gap-4">
                <input type="hidden" name="id" value={socio.id} />
                <div>
                  <label htmlFor="name" className="text-sm font-medium">
                    Nombre
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    maxLength={120}
                    defaultValue={socio.name}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    defaultValue={socio.email}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="text-sm font-medium">
                    Teléfono
                  </label>
                  <input id="phone" name="phone" maxLength={20} defaultValue={socio.phone ?? ""} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="planId" className="text-sm font-medium">
                    Plan
                  </label>
                  <PlanSelect plans={planes} selectedId={socio.planId} includeEmpty />
                </div>
                <div>
                  <label htmlFor="notes" className="text-sm font-medium">
                    Notas
                  </label>
                  <textarea id="notes" name="notes" maxLength={500} rows={3} defaultValue={socio.notes ?? ""} className={inputClass} />
                </div>
                <div>
                  <button
                    type="submit"
                    className="bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>

            <div className="border border-gris bg-blanco p-5">
              <h2 className="font-display text-xl font-bold uppercase">Cambiar contraseña</h2>
              <form action={resetPassword} className="mt-4 grid gap-4">
                <input type="hidden" name="id" value={socio.id} />
                <div>
                  <label htmlFor="password" className="text-sm font-medium">
                    Nueva contraseña
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={100}
                    autoComplete="new-password"
                    className={inputClass}
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="border border-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide hover:bg-carbon hover:text-blanco"
                  >
                    Cambiar contraseña
                  </button>
                </div>
              </form>
            </div>
          </>
        ) : null}
      </section>
    </>
  );
}