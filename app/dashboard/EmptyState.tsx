"use client";

import { motion } from "framer-motion";
import { type LucideIcon, Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  className?: string;
}

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={`flex flex-col items-center justify-center text-center py-10 px-6 ${className ?? ""}`}
    >
      <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-cyan-400/10 border border-border">
        <div className="absolute inset-0 rounded-2xl bg-blue-500/10 blur-lg" />
        <Icon className="relative h-6 w-6 text-blue-500" strokeWidth={1.75} />
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </motion.div>
  );
}