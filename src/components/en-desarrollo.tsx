export function EnDesarrollo({ titulo }: { titulo: string }) {
  return (
    <section>
      <h1 className="font-display text-4xl font-bold uppercase">{titulo}</h1>
      <p className="mt-3 text-gris">En desarrollo</p>
    </section>
  );
}