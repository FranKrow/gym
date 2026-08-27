import { EnDesarrollo } from "@/components/en-desarrollo";
import { requireRole } from "@/lib/auth-guards";

export default async function SociosPage() {
  await requireRole("admin");
  return <EnDesarrollo titulo="Socios" />;
}