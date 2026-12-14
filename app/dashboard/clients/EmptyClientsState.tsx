"use client";

import { motion } from "framer-motion";
import { UserPlus, Users } from "lucide-react";
import { Button } from "@/app/components/taskly/primitives/Button";

interface EmptyClientsStateProps {
  onAddClient: () => void;
}

export default function EmptyClientsState({ onAddClient }: EmptyClientsStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="taskly-agency-empty-clients flex flex-col items-center justify-center border py-20 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center border border-[var(--taskly-rule)] bg-[var(--taskly-paper)] text-[var(--taskly-secondary)]">
        <Users className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <p className="mt-5 text-[15px] font-medium text-[var(--taskly-ink)]">No clients yet</p>
      <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-[var(--taskly-secondary)]">
        Add your first client to start tracking relationships, projects, and revenue in one place.
      </p>
      <Button onClick={onAddClient} className="mt-5">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        Add your first client
      </Button>
    </motion.div>
  );
}
