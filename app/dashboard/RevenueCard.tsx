"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import type { RevenuePoint } from "./types/dashboard";

interface RevenueCardProps {
  data: RevenuePoint[];
}

export default function RevenueCard({ data }: RevenueCardProps) {
  const max = Math.max(...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const latest = data[data.length - 1];
  const previous = data[data.length - 2];
  const growth = previous
    ? (((latest.value - previous.value) / previous.value) * 100).toFixed(1)
    : "0";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl shadow-black/10 dark:shadow-black/20 backdrop-blur-xl"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">Revenue</h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">Last 6 months</p>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11.5px] font-medium text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
          <TrendingUp className="h-3 w-3" />
          {growth}%
        </div>
      </div>

      <p className="mt-4 text-[24px] font-semibold tracking-tight text-[var(--foreground)]">
        ${(total * 1000).toLocaleString()}
      </p>

      <div className="mt-6 flex items-end justify-between gap-2.5">
        {data.map((point, i) => {
          const heightPct = (point.value / max) * 100;
          const isLast = i === data.length - 1;
          return (
            <div key={point.month} className="flex flex-1 flex-col items-center gap-2">
              <div className="relative flex h-28 w-full items-end overflow-hidden rounded-md">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full rounded-md ${
                    isLast
                      ? "bg-gradient-to-t from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30"
                      : "bg-[var(--muted)]"
                  }`}
                />
              </div>
              <span
                className={`text-[11px] ${
                  isLast
                    ? "font-medium text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                {point.month}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}