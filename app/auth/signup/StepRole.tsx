"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import RoleSelector, { Role } from "../RoleSelector";

interface StepRoleProps {
  selected: Role | null;
  onSelect: (role: Role) => void;
  onNext: () => void;
}

export default function StepRole({
  selected,
  onSelect,
  onNext,
}: StepRoleProps) {
  return (
    <div>
      <div className="mb-7">
        <h2 className="text-[22px] font-semibold text-foreground dark:text-white/90 mb-2 tracking-[-0.3px] leading-snug">
          How will you use Taskly?
        </h2>

        <p className="text-sm text-muted-foreground dark:text-zinc-500 leading-relaxed">
          Choose the account type that fits your workflow.
        </p>
      </div>

      <RoleSelector
        selected={selected}
        onSelect={onSelect}
      />

      <motion.button
        type="button"
        onClick={onNext}
        disabled={!selected}
        whileHover={selected ? { y: -1 } : {}}
        whileTap={selected ? { scale: 0.985 } : {}}
        transition={{ duration: 0.15 }}
        className="
          mt-7 w-full flex items-center justify-center gap-2
          px-5 py-[11px] rounded-xl text-sm font-semibold
          text-white bg-cyan-600 hover:bg-cyan-500
          transition-all duration-200
          disabled:opacity-25 disabled:cursor-not-allowed
        "
        style={
          selected
            ? {
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.5), 0 0 0 1px rgba(6,182,212,0.3), 0 4px 24px -4px rgba(6,182,212,0.5)",
              }
            : {}
        }
      >
        Continue

        <ArrowRight className="w-4 h-4" />
      </motion.button>
    </div>
  );
}