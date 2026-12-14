"use client";

import { motion } from "framer-motion";
import { UserPlus, Users } from "lucide-react";

interface EmptyClientsStateProps {
  onAddClient: () => void;
}

export default function EmptyClientsState({ onAddClient }: EmptyClientsStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="taskly-agency-empty-clients flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] py-24 text-center backdrop-blur-xl"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-400/10">
        <Users className="h-7 w-7 text-blue-500 dark:text-blue-400" />
      </div>
      <p className="mt-5 text-[15px] font-medium text-[var(--foreground)]">No clients yet</p>
      <p className="mt-1.5 max-w-xs text-[13px] text-[var(--muted-foreground)]">
        Add your first client to start tracking relationships, projects, and revenue in one place.
      </p>
      <motion.button
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.97 }}
        onClick={onAddClient}
        className="mt-5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-4 py-2.5 text-[13px] font-medium text-white shadow-md shadow-blue-500/20"
      >
        <UserPlus className="h-[15px] w-[15px]" />
        Add your first client
      </motion.button>
    </motion.div>
  );
}