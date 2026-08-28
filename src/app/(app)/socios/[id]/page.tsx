import { notFound, redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bodyMetrics, plans, users } from "@/db/schema";
import { DialogButton } from "@/components/dialog";
import { ErrorBanner } from "@/components/error-banner";
import { EstadoBadge } from "@/components/estado-badge";
import { PlanSelect } from "@/components/plan-select";
import { RegistrarPagoForm } from "@/components/registrar-pago-form";
import { requireAuth } from "@/lib/auth-guards";
import { formatDate } from "@/lib/format";
import { estadoSocio } from "@/lib/socios";
import { registrarMedicion, resetPassword, updateSocio } from "../actions";

const inputClass =
  "mt-1 w-full min-w-0 border border-gris px-3 py-2 text-sm outline-none focus:border-naranja";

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
    if (user.id !== id) redirect("/mi-cuenta");
  } else if (user.role !== "admin" && user.role !== "recepcion") {
    redirect("/");
  }
  const esAdmin = user.role === "admin";
  const puedeRegistrar = user.role === "admin" || user.role === "recepcion";

  const socio = db.select().from(users).where(eq(users.id, numId)).get();
  if (!socio) notFound();

  const plan = socio.planId
    ? db.select().from(plans).where(eq(plans.id, socio.planId)).get()
    : undefined;
  const estado = estadoSocio(socio.planExpiresAt);
  const planes = db.select().from(plans).orderBy(plans.name).all();

  const mediciones = db
    .select()
    .from(bodyMetrics)
    .where(eq(bodyMetrics.userId, numId))
    .orderBy(desc(bodyMetrics.measuredAt))
    .all();
  const ultima = mediciones[0] ?? null;

  const hoy = new Date();
  const hoyInput = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

  return (
    <>
      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-4xl font-bold uppercase">{socio.name}</h1>
            <EstadoBadge estado={estado} />
          </div>
          <p className="mt-1 text-gris">Ficha del socio</p>
        </div>
        <div className="flex shrink-0 gap-2">
          {esAdmin ? (
            <DialogButton label="Editar">
              <h2 className="font-display text-xl font-bold uppercase">Editar socio</h2>
              <form action={updateSocio} className="mt-4 grid grid-cols-1 gap-4">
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
                    readOnly
                    defaultValue={socio.email}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-gris">
                    No se puede cambiar: es el email de acceso del socio.
                  </p>
                </div>
                <div>
                  <label htmlFor="phone" className="text-sm font-medium">
                    Teléfono
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    maxLength={20}
                    defaultValue={socio.phone ?? ""}
                    className={inputClass}
                  />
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
                  <textarea
                    id="notes"
                    name="notes"
                    maxLength={500}
                    rows={3}
                    defaultValue={socio.notes ?? ""}
                    className={inputClass}
                  />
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
              <hr className="hazard-stripes my-5 h-1" />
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
            </DialogButton>
          ) : null}
          {puedeRegistrar ? (
            <DialogButton label="Registrar pago">
              <h2 className="font-display text-xl font-bold uppercase">Registrar pago</h2>
              <RegistrarPagoForm
                planes={planes}
                socioId={socio.id}
                planId={socio.planId ?? undefined}
                ok={`/socios/${socio.id}`}
              />
            </DialogButton>
          ) : null}
        </div>
      </header>

      <ErrorBanner code={error} />

      <section className="mt-6 border border-gris bg-blanco p-5">
        <h2 className="font-display text-xl font-bold uppercase">Datos</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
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
        </dl>
        {socio.notes ? (
          <p className="mt-4 whitespace-pre-wrap border-t border-gris/50 pt-3 text-sm">
            <span className="text-gris">Notas: </span>
            {socio.notes}
          </p>
        ) : null}
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase">Ficha física</h2>
          {puedeRegistrar ? (
            <DialogButton label="Registrar medición">
              <h2 className="font-display text-xl font-bold uppercase">Registrar medición</h2>
              <form action={registrarMedicion} className="mt-4 grid grid-cols-1 gap-4">
                <input type="hidden" name="userId" value={socio.id} />
                <div>
                  <label htmlFor="measuredAt" className="text-sm font-medium">
                    Fecha{" "}
                    <span className="text-gris">(si se deja vacío se registra hoy)</span>
                  </label>
                  <input
                    id="measuredAt"
                    name="measuredAt"
                    type="date"
                    defaultValue={hoyInput}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="alturaCm" className="text-sm font-medium">
                    Altura (cm)
                  </label>
                  <input
                    id="alturaCm"
                    name="alturaCm"
                    type="number"
                    step="0.1"
                    defaultValue={ultima?.alturaCm ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pesoKg" className="text-sm font-medium">
                    Peso (kg)
                  </label>
                  <input
                    id="pesoKg"
                    name="pesoKg"
                    type="number"
                    step="0.1"
                    defaultValue={ultima?.pesoKg ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="grasaPct" className="text-sm font-medium">
                    Grasa corporal (%)
                  </label>
                  <input
                    id="grasaPct"
                    name="grasaPct"
                    type="number"
                    step="0.1"
                    defaultValue={ultima?.grasaPct ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="cinturaCm" className="text-sm font-medium">
                    Cintura (cm)
                  </label>
                  <input
                    id="cinturaCm"
                    name="cinturaCm"
                    type="number"
                    step="0.1"
                    defaultValue={ultima?.cinturaCm ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="musculoPct" className="text-sm font-medium">
                    Músculo (%)
                  </label>
                  <input
                    id="musculoPct"
                    name="musculoPct"
                    type="number"
                    step="0.1"
                    defaultValue={ultima?.musculoPct ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="notas" className="text-sm font-medium">
                    Notas
                  </label>
                  <textarea
                    id="notas"
                    name="notas"
                    maxLength={500}
                    rows={2}
                    defaultValue={ultima?.notas ?? ""}
                    className={inputClass}
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
                  >
                    Guardar medición
                  </button>
                </div>
              </form>
            </DialogButton>
          ) : null}
        </div>

        <div className="mt-4 overflow-x-auto border border-gris bg-blanco">
          <table className="w-full text-sm">
            <thead className="border-b border-gris bg-hormigon">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Fecha</th>
                <th className="px-4 py-2 text-left font-medium">Altura (cm)</th>
                <th className="px-4 py-2 text-left font-medium">Peso (kg)</th>
                <th className="px-4 py-2 text-left font-medium">Grasa (%)</th>
                <th className="px-4 py-2 text-left font-medium">Cintura (cm)</th>
                <th className="px-4 py-2 text-left font-medium">Músculo (%)</th>
                <th className="px-4 py-2 text-left font-medium">Notas</th>
              </tr>
            </thead>
            <tbody>
              {mediciones.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-3 text-center text-gris">
                    Todavía no hay mediciones registradas.
                  </td>
                </tr>
              ) : (
                mediciones.map((m, i) => (
                  <tr
                    key={m.id}
                    className={
                      i === 0
                        ? "border-b border-gris/50 bg-hormigon/50"
                        : "border-b border-gris/50"
                    }
                  >
                    <td className="px-4 py-2">
                      {formatDate(m.measuredAt)}
                      {i === 0 ? (
                        <span className="ml-2 border border-naranja px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-naranja">
                          última
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-2">{m.alturaCm ?? "—"}</td>
                    <td className="px-4 py-2">{m.pesoKg ?? "—"}</td>
                    <td className="px-4 py-2">{m.grasaPct ?? "—"}</td>
                    <td className="px-4 py-2">{m.cinturaCm ?? "—"}</td>
                    <td className="px-4 py-2">{m.musculoPct ?? "—"}</td>
                    <td className="px-4 py-2">{m.notas ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
