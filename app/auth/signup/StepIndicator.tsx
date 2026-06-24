"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { STEPS } from "./constance";

interface StepIndicatorProps {
  current: number;
}

export default function StepIndicator({
  current,
}: StepIndicatorProps) {
  return (
    <div className="w-full mb-8 px-2 sm:px-4">
      <div className="flex items-start justify-between w-full">
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;

          return (
            <div
              key={label}
              className={`flex items-start ${
                i !== STEPS.length - 1 ? "flex-1" : ""
              }`}
            >
              <div className="flex flex-col items-center min-w-0">
                <motion.div
                  animate={{
                    background: done
                      ? "linear-gradient(135deg, #06b6d4, #818cf8)"
                      : active
                      ? "rgba(6,182,212,0.1)"
                      : "rgba(255,255,255,0.03)",
                    borderColor: done
                      ? "transparent"
                      : active
                      ? "rgba(6,182,212,0.35)"
                      : "rgba(255,255,255,0.06)",
                  }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center justify-center w-8 h-8 rounded-full border shrink-0"
                >
                  {done ? (
                    <Check
                      className="w-3.5 h-3.5 text-white"
                      strokeWidth={3}
                    />
                  ) : (
                    <span
                      className={`text-xs font-semibold ${
                        active
                          ? "text-cyan-400"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {i + 1}
                    </span>
                  )}
                </motion.div>

                <span
                  className={`mt-2 text-center text-[9px] sm:text-[11px] uppercase tracking-wider font-medium leading-tight max-w-[70px] sm:max-w-none ${
                    active
                      ? "text-cyan-400"
                      : done
                      ? "text-zinc-500"
                      : "text-zinc-400 dark:text-zinc-500"
                  }`}
                >
                  {label}
                </span>
              </div>

              {i < STEPS.length - 1 && (
                <div className="relative flex-1 h-px mx-2 sm:mx-4 mt-4">
                  <div className="absolute inset-0 bg-zinc-200 dark:bg-white/5" />

                  <motion.div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-indigo-500"
                    animate={{
                      width: done ? "100%" : "0%",
                    }}
                    transition={{
                      duration: 0.5,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}