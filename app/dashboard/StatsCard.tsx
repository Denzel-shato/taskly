"use client";

import { motion } from "framer-motion";
import { type LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { StatCardData } from "./types/dashboard";

interface StatsCardProps {
  data: StatCardData;
  icon: LucideIcon;
  index?: number;
}

function Sparkline({ values, trend }: { values: number[]; trend: "up" | "down" }) {
  const width = 240;
  const height = 40;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  });

  const linePath = `M${points.join(" L")}`;
  const areaPath = `M0,${height} L${points.join(" L")} L${width},${height} Z`;
  const color = trend === "up" ? "#22d3ee" : "#fb7185";
  const gradientId = `spark-${trend}-${values.join("").slice(0, 4)}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-10 w-full"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StatsCard({ data, icon: Icon, index = 0 }: StatsCardProps) {
  const isUp = data.trend === "up";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition-colors duration-300 hover:border-blue-500/20 hover:shadow-blue-500/10"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-blue-500/0 blur-2xl transition-colors duration-500 group-hover:bg-blue-500/10" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-400/10 border border-border">
          <Icon className="h-[18px] w-[18px] text-cyan-500" strokeWidth={1.9} />
        </div>
        <div
          className={`flex items-center gap-1 rounded-full px-2 py-1 text-[11.5px] font-medium ${
            isUp
              ? "bg-emerald-500/10 text-emerald-500"
              : "bg-rose-500/10 text-rose-500"
          }`}
        >
          {isUp ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {data.change}
        </div>
      </div>

      <p className="relative z-10 mt-5 text-[26px] font-semibold tracking-tight text-foreground">
        {data.value}
      </p>
      <p className="relative z-10 mt-1 text-[12.5px] text-muted-foreground">{data.label}</p>

      <div className="relative z-10 mt-4">
        <Sparkline values={data.sparkline} trend={data.trend} />
      </div>
    </motion.div>
  );
}