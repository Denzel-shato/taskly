"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Users, UserCheck, Clock, DollarSign } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number;
  prefix?: string;
  icon: React.ElementType;
  trend: string;
  trendUp: boolean;
  delay: number;
  format?: "number" | "currency";
}

function useCountUp(target: number, duration = 1200, start = false) {
  const [count, setCount] = useState(0);
  const raf = useRef<number>(0);

  useEffect(() => {
    if (!start) return;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration, start]);

  return count;
}

function StatCard({
  label,
  value,
  prefix = "",
  icon: Icon,
  trend,
  trendUp,
  delay,
  format = "number",
}: StatCardProps) {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const count = useCountUp(value, 1000, visible && !prefersReducedMotion);
  const displayedCount = prefersReducedMotion ? value : count;

  const display =
    format === "currency"
      ? `${prefix}${displayedCount >= 1000 ? `${(displayedCount / 1000).toFixed(displayedCount % 1000 === 0 ? 0 : 1)}k` : displayedCount}`
      : `${prefix}${displayedCount}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      onAnimationComplete={() => setVisible(true)}
      className="taskly-agency-client-stat rounded-sm border border-[var(--taskly-rule)] bg-[var(--taskly-plate)] p-5 shadow-none"
    >
      <div className="flex items-start justify-between">
        <div className="taskly-agency-client-stat__icon flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--taskly-rule)] bg-[var(--taskly-paper)]">
          <Icon className="h-[17px] w-[17px] text-[var(--taskly-accent)]" />
        </div>
        <span
          className={`rounded-sm border border-[var(--taskly-rule)] px-2 py-0.5 text-[10px] font-medium ${
            trendUp
              ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400"
              : "bg-rose-500/10 text-rose-600 dark:bg-rose-400/10 dark:text-rose-400"
          }`}
        >
          {trend}
        </span>
      </div>

      <p className="taskly-agency-client-stat__value mt-4 text-[26px] font-semibold tracking-tight text-[var(--taskly-ink)]">
        {display}
      </p>
      <p className="taskly-agency-client-stat__label mt-0.5 text-[12.5px] text-[var(--taskly-secondary)]">{label}</p>
    </motion.div>
  );
}

interface ClientStatsProps {
  total: number;
  active: number;
  pending: number;
  totalRevenue: number;
  /** New clients added since the start of the current calendar month */
  newThisMonth: number;
  /** Same period last year's revenue, used to compute YoY growth */
  revenueLastYear: number;
}

export default function ClientStats({
  total,
  active,
  pending,
  totalRevenue,
  newThisMonth,
  revenueLastYear,
}: ClientStatsProps) {
  const activePct = total > 0 ? Math.round((active / total) * 100) : 0;

  const revenueGrowthPct =
    revenueLastYear > 0
      ? Math.round(((totalRevenue - revenueLastYear) / revenueLastYear) * 100)
      : null;

  const stats: StatCardProps[] = [
    {
      label: "Total Clients",
      value: total,
      icon: Users,
      trend: `${newThisMonth >= 0 ? "+" : ""}${newThisMonth} this month`,
      trendUp: newThisMonth >= 0,
      delay: 0.05,
      format: "number",
    },
    {
      label: "Active Clients",
      value: active,
      icon: UserCheck,
      trend: `${activePct}% of total`,
      trendUp: activePct >= 50,
      delay: 0.1,
      format: "number",
    },
    {
      label: "Pending Clients",
      value: pending,
      icon: Clock,
      trend: pending > 0 ? "Needs follow-up" : "All caught up",
      trendUp: pending === 0,
      delay: 0.15,
      format: "number",
    },
    {
      label: "Lifetime Revenue",
      value: totalRevenue,
      prefix: "$",
      icon: DollarSign,
      trend:
        revenueGrowthPct === null
          ? "No data for last year"
          : `${revenueGrowthPct >= 0 ? "+" : ""}${revenueGrowthPct}% vs last year`,
      trendUp: revenueGrowthPct === null ? true : revenueGrowthPct >= 0,
      delay: 0.2,
      format: "currency",
    },
  ];

  return (
    <div className="taskly-agency-client-stats grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {stats.map((s) => (
        <StatCard key={s.label} {...s} />
      ))}
    </div>
  );
}