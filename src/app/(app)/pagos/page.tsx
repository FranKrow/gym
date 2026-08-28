import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { plans, users, payments } from "@/db/schema";
import { DialogButton } from "@/components/dialog";
import { ErrorBanner } from "@/components/error-banner";
import { RegistrarPagoForm } from "@/components/registrar-pago-form";
import { requireRole } from "@/lib/auth-guards";
import { formatDate, formatMoney } from "@/lib/format";
import { DIAS_MS, historialPagos, morosos, recaudacionMes } from "@/lib/pagos";

function atrasoDias(planExpiresAt: number): string {
  const dias = Math.floor((Date.now() - planExpiresAt) / DIAS_MS);
  return dias === 1 ? "1 día" : `${dias} días`;
}

export default async function PagosPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; page?: string }>;
}) {
  await requireRole("admin", "recepcion");
  const { error, page: pageRaw } = await searchParams;

  const socios = db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(eq(users.role, "socio"))
    .orderBy(users.name)
    .all();
  const planes = db.select().from(plans).orderBy(plans.name).all();
  const mora = morosos();
  const recaudacion = recaudacionMes();
  const totalPagos = db.select({ c: count() }).from(payments).get()?.c ?? 0;
  const perPage = 5;
  const totalPaginas = Math.max(1, Math.ceil(totalPagos / perPage));
  const pagina = Math.max(1, Math.min(totalPaginas, Number(pageRaw) || 1));
  const historial = historialPagos(perPage, (pagina - 1) * perPage);

  return (
    <>
      <header className="flex items-start justify-between gap-4">
        <h1 className="font-display text-4xl font-bold uppercase">Pagos</h1>
        <DialogButton label="Registrar pago">
          <h2 className="font-display text-xl font-bold uppercase">Registrar pago</h2>
          <RegistrarPagoForm planes={planes} socios={socios} />
        </DialogButton>
      </header>

      <ErrorBanner code={error} />

      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border border-gris bg-blanco p-5">
          <p className="text-sm text-gris">Recaudación del mes</p>
          <p className="font-display mt-3 text-4xl font-bold text-carbon">
            {formatMoney(recaudacion)}
          </p>
        </div>
        <div className="border border-gris bg-blanco p-5">
          <p className="text-sm text-gris">Morosos</p>
          <p className="font-display mt-3 text-4xl font-bold text-carbon">
            {String(mora.length)}
          </p>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-xl font-bold uppercase">Morosos</h2>
        <div className="mt-4 overflow-x-auto border border-gris bg-blanco">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-gris bg-hormigon">
              <tr>
                <th className="px-4 py-2 font-medium">Nombre</th>
                <th className="px-4 py-2 font-medium">Plan</th>
                <th className="px-4 py-2 font-medium">Vencimiento</th>
                <th className="px-4 py-2 font-medium">Atraso</th>
                <th className="px-4 py-2 font-medium">Cobrar</th>
              </tr>
            </thead>
            <tbody>
              {mora.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-gris">
                    Sin morosos. ¡Todo al día!
                  </td>
                </tr>
              ) : (
                mora.map((m) => {
                  return (
                    <tr key={m.id} className="border-b border-gris/50 last:border-0">
                      <td className="px-4 py-2.5">
                        <Link
                          href={`/socios/${m.id}`}
                          className="font-medium underline-offset-2 hover:text-naranja hover:underline"
                        >
                          {m.name}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5">{m.planName ?? "—"}</td>
                      <td className="px-4 py-2.5">
                        {m.planExpiresAt !== null ? formatDate(m.planExpiresAt) : "—"}
                      </td>
                      <td className="px-4 py-2.5">{atrasoDias(m.planExpiresAt ?? 0)}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <DialogButton
                          label="Cobrar"
                          triggerClassName="text-sm font-semibold text-naranja hover:underline"
                        >
                          <h2 className="font-display text-xl font-bold uppercase">
                            Registrar pago
                          </h2>
                          <RegistrarPagoForm
                            planes={planes}
                            socioId={m.id}
                            planId={m.planId ?? undefined}
                            ok={`/socios/${m.id}`}
                          />
                        </DialogButton>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-xl font-bold uppercase">Historial de pagos</h2>
        <div className="mt-4 overflow-x-auto border border-gris bg-blanco">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-gris bg-hormigon">
              <tr>
                <th className="px-4 py-2 font-medium">Fecha</th>
                <th className="px-4 py-2 font-medium">Socio</th>
                <th className="px-4 py-2 font-medium">Plan</th>
                <th className="px-4 py-2 font-medium">Método</th>
                <th className="px-4 py-2 font-medium">Monto</th>
                <th className="px-4 py-2 font-medium">Vence hasta</th>
              </tr>
            </thead>
            <tbody>
              {historial.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-gris">
                    Todavía no hay pagos registrados.
                  </td>
                </tr>
              ) : (
                historial.map((p) => (
                  <tr key={p.id} className="border-b border-gris/50 last:border-0">
                    <td className="px-4 py-2.5">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-2.5">{p.socioName ?? "—"}</td>
                    <td className="px-4 py-2.5">{p.planName ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      {p.method === "efectivo" ? "Efectivo" : "Transferencia"}
                    </td>
                    <td className="px-4 py-2.5">{formatMoney(p.monto)}</td>
                    <td className="px-4 py-2.5">{formatDate(p.paidUntil)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <nav className="mt-4 flex items-center justify-between gap-4 text-sm">
          <span className="text-gris">
            Página {pagina} de {totalPaginas} · {totalPagos} pagos
          </span>
          <div className="flex gap-2">
            {pagina > 1 ? (
              <Link href={`/pagos?page=${pagina - 1}`} className="border border-gris px-3 py-1.5 font-medium hover:border-naranja hover:text-naranja">
                ← Anterior
              </Link>
            ) : (
              <span aria-disabled className="cursor-default border border-gris/50 px-3 py-1.5 text-gris">
                ← Anterior
              </span>
            )}
            {pagina < totalPaginas ? (
              <Link href={`/pagos?page=${pagina + 1}`} className="border border-gris px-3 py-1.5 font-medium hover:border-naranja hover:text-naranja">
                Siguiente →
              </Link>
            ) : (
              <span aria-disabled className="cursor-default border border-gris/50 px-3 py-1.5 text-gris">
                Siguiente →
              </span>
            )}
          </div>
        </nav>
      </section>
    </>
  );
}
