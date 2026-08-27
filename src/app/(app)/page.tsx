import { requireAuth } from "@/lib/auth-guards";

const stats = [
  { label: "Socios activos", valor: "86" },
  { label: "Recaudación del mes", valor: "$4.120" },
  { label: "Pagos vencidos", valor: "7" },
  { label: "Clases hoy", valor: "12" },
];

export default async function InicioPage() {
  const user = await requireAuth();

  return (
    <>
      <h1 className="font-display text-4xl font-bold uppercase">
        {user.role === "socio" ? "Mi cuenta" : "Inicio"}
      </h1>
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