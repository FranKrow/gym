const moneyFormatter = new Intl.NumberFormat("es", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(cents: number): string {
  return `$${moneyFormatter.format(cents / 100)}`;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("es", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDuration(days: number): string {
  if (days % 365 === 0) {
    const years = days / 365;
    return years === 1 ? "1 año" : `${years} años`;
  }
  if (days % 30 === 0) {
    const months = days / 30;
    return months === 1 ? "1 mes" : `${months} meses`;
  }
  return days === 1 ? "1 día" : `${days} días`;
}