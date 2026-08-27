export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { ensureSchema } = await import("@/db");
  const { ensureAdmin } = await import("@/db/seed");
  ensureSchema();
  ensureAdmin();
}