import { EnDesarrollo } from "@/components/en-desarrollo";
import { requireRole } from "@/lib/auth-guards";

export default async function ReportesPage() {
  await requireRole("admin");
  return <EnDesarrollo titulo="Reportes" />;
}