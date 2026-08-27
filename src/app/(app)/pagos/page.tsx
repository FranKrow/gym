import { EnDesarrollo } from "@/components/en-desarrollo";
import { requireRole } from "@/lib/auth-guards";

export default async function PagosPage() {
  await requireRole("admin", "recepcion");
  return <EnDesarrollo titulo="Pagos" />;
}