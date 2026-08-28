import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bodyMetrics, plans, users } from "@/db/schema";
import { EstadoBadge } from "@/components/estado-badge";
import { requireAuth } from "@/lib/auth-guards";
import { formatDate } from "@/lib/format";
import { estadoSocio } from "@/lib/socios";

export default async function MiCuentaPage() {
  const session = await requireAuth();
  const id = Number(session.id);
  const user = db.select().from(users).where(eq(users.id, id)).get();
  if (!user) redirect("/");

  const plan = user.planId
    ? db.select().from(plans).where(eq(plans.id, user.planId)).get()
    : undefined;

  const ultimaMedicion = db
    .select()
    .from(bodyMetrics)
    .where(eq(bodyMetrics.userId, id))
    .orderBy(desc(bodyMetrics.measuredAt))
    .get() ?? null;

  return (
    <>
      <h1 className="font-display text-4xl font-bold uppercase">Mi cuenta</h1>
      <p className="mt-1 text-gris">Hola, {user.name}.</p>

      <section className="mt-8 max-w-xl border border-gris bg-blanco p-5">
        <dl className="grid gap-3 text-sm">
          <div>
            <dt className="text-gris">Nombre</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt className="text-gris">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt className="text-gris">Teléfono</dt>
            <dd>{user.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-gris">Plan</dt>
            <dd>{plan?.name ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-gris">Vencimiento</dt>
            <dd>{user.planExpiresAt !== null ? formatDate(user.planExpiresAt) : "—"}</dd>
          </div>
          <div>
            <dt className="text-gris">Estado</dt>
            <dd>
              <EstadoBadge estado={estadoSocio(user.planExpiresAt)} />
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-8 max-w-xl border border-gris bg-blanco p-5">
        <h2 className="font-display text-xl font-bold uppercase">Ficha física</h2>
        {ultimaMedicion ? (
          <dl className="mt-4 grid gap-3 text-sm">
            <div>
              <dt className="text-gris">Fecha</dt>
              <dd>{formatDate(ultimaMedicion.measuredAt)}</dd>
            </div>
            <div>
              <dt className="text-gris">Altura</dt>
              <dd>{ultimaMedicion.alturaCm ?? "—"}{ultimaMedicion.alturaCm !== null ? " cm" : ""}</dd>
            </div>
            <div>
              <dt className="text-gris">Peso</dt>
              <dd>{ultimaMedicion.pesoKg ?? "—"}{ultimaMedicion.pesoKg !== null ? " kg" : ""}</dd>
            </div>
            <div>
              <dt className="text-gris">Grasa</dt>
              <dd>{ultimaMedicion.grasaPct ?? "—"}{ultimaMedicion.grasaPct !== null ? " %" : ""}</dd>
            </div>
            <div>
              <dt className="text-gris">Cintura</dt>
              <dd>{ultimaMedicion.cinturaCm ?? "—"}{ultimaMedicion.cinturaCm !== null ? " cm" : ""}</dd>
            </div>
            <div>
              <dt className="text-gris">Músculo</dt>
              <dd>{ultimaMedicion.musculoPct ?? "—"}{ultimaMedicion.musculoPct !== null ? " %" : ""}</dd>
            </div>
            {ultimaMedicion.notas ? (
              <div>
                <dt className="text-gris">Notas</dt>
                <dd className="whitespace-pre-wrap">{ultimaMedicion.notas}</dd>
              </div>
            ) : null}
          </dl>
        ) : (
          <p className="mt-4 text-sm text-gris">Sin mediciones registradas.</p>
        )}
      </section>
    </>
  );
}