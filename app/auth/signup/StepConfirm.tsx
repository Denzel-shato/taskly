"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import { Role } from "../RoleSelector";

interface StepConfirmProps {
  role: Role;
}

export default function StepConfirm({
  role,
}: StepConfirmProps) {
  const isAgency = role === "agency";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center text-center py-4"
    >
      {/* Success ring animation */}
      <div className="relative mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            duration: 0.5,
            delay: 0.1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-600/15 to-indigo-600/15 border border-cyan-500/15 flex items-center justify-center"
          style={{
            boxShadow:
              "0 0 32px -8px rgba(6,182,212,0.3)",
          }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.3,
              delay: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <Check
              className="w-6 h-6 text-cyan-400"
              strokeWidth={2.5}
            />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0.5 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{
            duration: 1.4,
            delay: 0.3,
            repeat: Infinity,
            repeatDelay: 1.0,
          }}
          className="absolute inset-0 rounded-full border border-cyan-500/25"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <div className="flex items-center justify-center gap-1.5 mb-3">
          <Sparkles className="w-3 h-3 text-cyan-500/60" />

          <span className="text-[10px] font-semibold text-cyan-600/80 uppercase tracking-widest">
            Account created
          </span>
        </div>

        <h2 className="text-[22px] font-semibold text-foreground dark:text-white/90 tracking-[-0.3px] leading-snug mb-2.5">
          {isAgency
            ? "Your workspace is ready"
            : "You've been added to your team"}
        </h2>

        <p className="text-sm text-muted-foreground dark:text-zinc-500 max-w-[260px] mx-auto leading-relaxed">
          {isAgency
            ? "Your agency workspace has been set up. Start by inviting your first client."
            : "Your client portal is live. Check your email for next steps from your agency."}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="flex flex-col gap-3 mt-9 w-full"
      >
        <Link
          href={isAgency ? "/dashboard" : "/portal"}
          className="
            flex items-center justify-center gap-2
            px-5 py-[11px]
            rounded-xl
            text-sm
            font-semibold
            text-white
            bg-cyan-600
            hover:bg-cyan-500
            transition-all duration-200
            hover:-translate-y-px
          "
          style={{
            boxShadow:
              "0 1px 2px rgba(0,0,0,0.5), 0 0 0 1px rgba(6,182,212,0.3), 0 4px 24px -4px rgba(6,182,212,0.5)",
          }}
        >
          {isAgency
            ? "Go to dashboard"
            : "Open my portal"}

          <ArrowRight className="w-4 h-4" />
        </Link>

        <Link
          href="/auth/login"
          className="text-sm text-zinc-700 hover:text-zinc-400 transition-colors duration-200"
        >
          Back to sign in
        </Link>
      </motion.div>
    </motion.div>
  );
}