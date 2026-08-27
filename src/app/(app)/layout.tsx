import Link from "next/link";
import type { Role } from "@/db/schema";
import { requireAuth } from "@/lib/auth-guards";
import { logoutAction } from "./actions";

const navPorRol: Record<Role, { href: string; label: string }[]> = {
  admin: [
    { href: "/", label: "Inicio" },
    { href: "/socios", label: "Socios" },
    { href: "/planes", label: "Planes" },
    { href: "/pagos", label: "Pagos" },
    { href: "/clases", label: "Clases" },
    { href: "/checkin", label: "Check-in" },
    { href: "/reportes", label: "Reportes" },
  ],
  recepcion: [
    { href: "/", label: "Inicio" },
    { href: "/checkin", label: "Check-in" },
    { href: "/pagos", label: "Pagos" },
    { href: "/clases", label: "Clases" },
  ],
  socio: [{ href: "/mi-cuenta", label: "Mi cuenta" }],
};

const rolLabel: Record<Role, string> = {
  admin: "Administrador",
  recepcion: "Recepción",
  socio: "Socio",
};

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAuth();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 flex-col bg-carbon text-blanco">
        <Link href="/" className="hazard-stripes block h-3" aria-label="My Gym" />
        <div className="px-5 py-6">
          <p className="font-display text-2xl font-bold uppercase">My Gym</p>
          <p className="mt-1 text-xs text-gris">Panel de gestión</p>
        </div>
        <nav className="flex-1 px-3">
          {navPorRol[user.role].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block border-l-2 border-transparent py-2 pl-3 text-sm hover:border-naranja hover:text-naranja"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gris bg-blanco px-8 py-4">
          <div>
            <p className="font-semibold">{user.name}</p>
            <p className="text-xs text-gris">{rolLabel[user.role]}</p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="border border-carbon px-4 py-1.5 text-sm hover:bg-carbon hover:text-blanco"
            >
              Cerrar sesión
            </button>
          </form>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}