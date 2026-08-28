import { registrarPago } from "@/app/(app)/pagos/actions";
import { formatMoney } from "@/lib/format";

const inputClass =
  "mt-1 w-full min-w-0 border border-gris px-3 py-2 text-sm outline-none focus:border-naranja";

export function RegistrarPagoForm({
  planes,
  socios = [],
  socioId,
  planId,
  ok,
}: {
  planes: { id: number; name: string; priceCents: number }[];
  socios?: { id: number; name: string }[];
  socioId?: number;
  planId?: number;
  ok?: string;
}) {
  return (
    <form action={registrarPago} className="mt-4 grid grid-cols-1 gap-4">
      {ok ? <input type="hidden" name="ok" value={ok} /> : null}
      {socioId !== undefined ? (
        <input type="hidden" name="userId" value={socioId} />
      ) : (
        <div>
          <label htmlFor="userId" className="text-sm font-medium">
            Socio
          </label>
          <select id="userId" name="userId" required className={inputClass}>
            {socios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="planId" className="text-sm font-medium">
          Plan
        </label>
        <select
          id="planId"
          name="planId"
          required
          defaultValue={planId ?? undefined}
          className={inputClass}
        >
          {planes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {formatMoney(p.priceCents)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="monto" className="text-sm font-medium">
          Monto $
        </label>
        <input
          id="monto"
          name="monto"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="Vacío = precio del plan"
          className={inputClass}
        />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Método</legend>
        <div className="mt-1 flex gap-4">
          <label className="flex items-center text-sm">
            <input
              type="radio"
              name="method"
              value="efectivo"
              defaultChecked
              className="mr-2.5"
            />
            Efectivo
          </label>
          <label className="flex items-center text-sm">
            <input
              type="radio"
              name="method"
              value="transferencia"
              className="mr-2.5"
            />
            Transferencia
          </label>
        </div>
      </fieldset>
      <button
        type="submit"
        className="bg-carbon px-4 py-2 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-naranja"
      >
        Registrar pago
      </button>
      <p className="mt-1 text-xs text-gris">
        Si el socio está activo, la cuota extiende desde su vencimiento; si está vencido o sin
        plan, desde hoy.
      </p>
    </form>
  );
}
