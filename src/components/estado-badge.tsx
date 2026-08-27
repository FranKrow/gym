import type { EstadoSocio } from "@/lib/socios";

const styles: Record<EstadoSocio, string> = {
  activo: "border-green-700 bg-green-700/10 text-green-700",
  vencido: "border-naranja bg-naranja/10 text-naranja",
  sin_plan: "border-gris bg-gris/10 text-gris",
};

const labels: Record<EstadoSocio, string> = {
  activo: "Activo",
  vencido: "Vencido",
  sin_plan: "Sin plan",
};

export function EstadoBadge({ estado }: { estado: EstadoSocio }) {
  return (
    <span className={`inline-block border px-2 py-0.5 text-xs font-medium ${styles[estado]}`}>
      {labels[estado]}
    </span>
  );
}