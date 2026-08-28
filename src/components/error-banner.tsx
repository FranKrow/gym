const errorTexts: Record<string, string> = {
  "1": "No se pudo completar la acción. Revisá los datos e intentá de nuevo.",
  "plan-en-uso": "Hay socios con este plan asignado. No se puede eliminar.",
  "email-duplicado": "Ya existe un socio con ese email.",
  "socio-invalido": "Socio no válido.",
  "plan-invalido": "Plan no válido.",
};

export function ErrorBanner({ code }: { code?: string }) {
  if (!code) return null;
  return (
    <p className="border border-naranja bg-hormigon px-3 py-2 text-sm text-carbon">
      {errorTexts[code] ?? errorTexts["1"]}
    </p>
  );
}