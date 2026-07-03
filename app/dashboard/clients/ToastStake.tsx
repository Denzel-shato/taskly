"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";
import type { ToastItem } from "./hooks/useToast";

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const variantStyles = {
  success: { icon: CheckCircle2, iconClass: "text-emerald-500 dark:text-emerald-400" },
  error: { icon: XCircle, iconClass: "text-rose-500 dark:text-rose-400" },
  info: { icon: Info, iconClass: "text-blue-500 dark:text-blue-400" },
} as const;

export default function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2.5">
      <AnimatePresence>
        {toasts.map((toast) => {
          const { icon: Icon, iconClass } = variantStyles[toast.variant];
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 shadow-xl shadow-black/10 backdrop-blur-xl dark:shadow-black/30"
            >
              <Icon className={`mt-0.5 h-[17px] w-[17px] shrink-0 ${iconClass}`} />
              <p className="flex-1 text-[13px] leading-snug text-[var(--foreground)]">
                {toast.message}
              </p>
              <button
                onClick={() => onDismiss(toast.id)}
                className="shrink-0 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              >
                <X className="h-[14px] w-[14px]" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}