"use client";

import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import type { TeamMember } from "./types/dashboard";

interface TeamCardProps {
  members: TeamMember[];
}

export default function TeamCard({ members }: TeamCardProps) {
  const onlineCount = members.filter((m) => m.online).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl shadow-black/10 dark:shadow-black/20 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">Team Members</h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
            {onlineCount} online now
          </p>
        </div>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--muted-foreground)] transition-colors hover:border-blue-400/30 hover:text-[var(--foreground)]"
        >
          <UserPlus className="h-[14px] w-[14px]" />
          Invite
        </motion.button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        {members.map((member, i) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
            whileHover={{ y: -2 }}
            className="group flex flex-col items-center gap-1.5"
          >
            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[13px] font-semibold text-white shadow-md shadow-black/30">
                {member.initials}
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-[var(--background)] ${
                  member.online ? "bg-emerald-400" : "bg-[var(--muted-foreground)]"
                }`}
              />
            </div>
            <span className="text-[11px] text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
              {member.name.split(" ")[0]}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}