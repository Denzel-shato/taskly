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
  invoice_sent: "text-blue-300 bg-blue-500/10 border-blue-400/20",
  client_registered: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
  message_received: "text-violet-300 bg-violet-400/10 border-violet-400/20",
  project_approved: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
  payment_received: "text-amber-300 bg-amber-400/10 border-amber-400/20",
};

export default function ActivityTimeline({ items }: ActivityTimelineProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
    >
      <h3 className="mb-5 text-[14.5px] font-semibold text-white">Recent Activity</h3>

      {items.length === 0 ? (
        <EmptyState
          icon={History}
          title="No activity yet"
          description="Updates from your clients and team will appear here."
        />
      ) : (
        <ul className="relative">
          <div className="absolute left-[15px] top-2 bottom-2 w-px bg-white/[0.08]" />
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
                  <p className="text-[13px] font-medium text-gray-200">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[12.5px] text-gray-500">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[11.5px] text-gray-600">{item.time}</p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}
