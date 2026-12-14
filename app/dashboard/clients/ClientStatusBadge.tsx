"use client";

import type { ClientStatus } from "./types/client";

const styles: Record<ClientStatus, string> = {
  active:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:border-emerald-400/20",
  pending:
    "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/20",
  inactive:
    "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:bg-rose-400/10 dark:text-rose-400 dark:border-rose-400/20",
};

const dots: Record<ClientStatus, string> = {
  active: "bg-emerald-500 dark:bg-emerald-400",
  pending: "bg-amber-500 dark:bg-amber-400",
  inactive: "bg-rose-500 dark:bg-rose-400",
};

const labels: Record<ClientStatus, string> = {
  active: "Active",
  pending: "Pending",
  inactive: "Inactive",
};

export default function ClientStatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span
      className={`taskly-agency-client-status inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} />
      {labels[status]}
    </span>
  );
}