"use client";

import { motion } from "framer-motion";
import {
  Receipt,
  UserPlus,
  MessageSquare,
  CheckCircle2,
  Wallet,
  History,
} from "lucide-react";
import type { ActivityItem, ActivityType } from "./types/dashboard";
import EmptyState from "./EmptyState";

interface ActivityTimelineProps {
  items: ActivityItem[];
}

const iconMap: Record<ActivityType, typeof Receipt> = {
  invoice_sent: Receipt,
  client_registered: UserPlus,
  message_received: MessageSquare,
  project_approved: CheckCircle2,
  payment_received: Wallet,
};

const colorMap: Record<ActivityType, string> = {
  invoice_sent: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  client_registered: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20",
  message_received: "text-violet-500 bg-violet-500/10 border-violet-500/20",
  project_approved: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
  payment_received: "text-amber-500 bg-amber-500/10 border-amber-500/20",
};

export default function ActivityTimeline({ items }: ActivityTimelineProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
    >
      <h3 className="mb-5 text-[14.5px] font-semibold text-foreground">Recent Activity</h3>

      {items.length === 0 ? (
        <EmptyState
          icon={History}
          title="No activity yet"
          description="Updates from your clients and team will appear here."
        />
      ) : (
        <ul className="relative">
          <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
          {items.map((item, i) => {
            const Icon = iconMap[item.type];
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: i * 0.07 }}
                className="relative flex gap-3.5 pb-5 last:pb-0"
              >
                <div
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${colorMap[item.type]}`}
                >
                  <Icon className="h-[15px] w-[15px]" strokeWidth={1.9} />
                </div>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[13px] font-medium text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[11.5px] text-muted-foreground/70">{item.time}</p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}