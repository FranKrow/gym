import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { loginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const session = await auth();
  if (session?.user) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center bg-carbon px-6">
      <div className="w-full max-w-sm">
        <div className="hazard-stripes h-2 w-24" />
        <h1 className="font-display mt-6 text-5xl font-bold uppercase leading-none text-blanco">
          My Gym
        </h1>
        <p className="mt-2 text-sm text-gris">Panel de gestión · acceso restringido</p>

        <form action={loginAction} className="mt-8 space-y-4 rounded-sm border border-gris bg-blanco p-6">
          {error ? (
            <p className="border border-naranja bg-hormigon px-3 py-2 text-sm">
              Email o contraseña incorrectos
            </p>
          ) : null}
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 w-full border border-gris px-3 py-2 text-sm outline-none focus:border-carbon"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1 w-full border border-gris px-3 py-2 text-sm outline-none focus:border-carbon"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-naranja py-2.5 text-sm font-semibold uppercase tracking-wide text-blanco hover:bg-[#e04400]"
          >
            Ingresar
          </button>
        </form>
      </div>
    </main>
  );
}