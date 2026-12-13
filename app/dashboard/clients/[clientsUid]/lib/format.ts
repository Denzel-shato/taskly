import { formatMoney } from "./money";

// Shows the currency's full minor unit ($2,430.50). This used to pass
// maximumFractionDigits: 0, which printed $2,431 on invoices and let a
// 4 x $98.50 line read as 4 x $99 = $394.
export function formatCurrency(amount: number, currency = "USD"): string {
  return formatMoney(amount, currency);
}

export function formatDate(date?: Date): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return formatDate(date);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}