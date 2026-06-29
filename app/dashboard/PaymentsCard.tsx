"use client";

import { motion } from "framer-motion";
import { Wallet } from "lucide-react";
import type { PaymentItem, PaymentStatus } from "./types/dashboard";
import EmptyState from "./EmptyState";

interface PaymentsCardProps {
  payments: PaymentItem[];
}

const statusStyles: Record<PaymentStatus, string> = {
  paid: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400",
  pending: "bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400",
  failed: "bg-rose-500/10 text-rose-600 dark:bg-rose-400/10 dark:text-rose-400",
};

const statusLabel: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
};

export default function PaymentsCard({ payments }: PaymentsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl shadow-black/10 dark:shadow-black/20 backdrop-blur-xl"
    >
      <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">Recent Payments</h3>

      {payments.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No payments yet"
          description="Completed transactions will be listed here."
        />
      ) : (
        <div className="mt-4 max-h-[220px] space-y-1 overflow-y-auto pr-1">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-[var(--muted)]"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[var(--foreground)]">
                  {payment.client}
                </p>
                <p className="text-[11.5px] text-[var(--muted-foreground)]">{payment.date}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="text-[13px] font-medium text-[var(--foreground)]">
                  ${payment.amount.toLocaleString()}
                </span>
                <span
                  className={`rounded-full px-2 py-1 text-[11px] font-medium ${statusStyles[payment.status]}`}
                >
                  {statusLabel[payment.status]}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}