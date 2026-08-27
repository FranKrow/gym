import type { Plan } from "@/db/schema";

export function PlanSelect({
  plans,
  selectedId,
  includeEmpty = false,
}: {
  plans: Plan[];
  selectedId?: number | null;
  includeEmpty?: boolean;
}) {
  return (
    <select
      name="planId"
      defaultValue={selectedId ?? ""}
      className="mt-1 w-full border border-gris px-3 py-2 text-sm outline-none focus:border-naranja"
    >
      {includeEmpty ? <option value="">Sin plan</option> : null}
      {plans.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );
}