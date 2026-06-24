"use client";

import { motion } from "framer-motion";
import {
  Building2,
  User,
  LayoutDashboard,
  FileText,
  MessageSquare,
  BarChart3,
  CheckCircle2,
  CreditCard,
} from "lucide-react";

export type Role = "agency" | "client";

interface RoleSelectorProps {
  selected: Role | null;
  onSelect: (role: Role) => void;
}

const roles = [
  {
    id: "agency" as Role,
    title: "Agency",
    subtitle: "For businesses & freelancers",
    description:
      "Manage multiple clients, track projects, handle billing, and deliver a premium portal experience.",
    icon: Building2,
    badge: "Most popular",
    features: [
      { icon: LayoutDashboard, text: "Full dashboard & analytics" },
      { icon: CreditCard, text: "Billing & invoicing" },
      { icon: BarChart3, text: "Client management" },
    ],
    badgeColor: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
  },
  {
    id: "client" as Role,
    title: "Client",
    subtitle: "For invited team members",
    description:
      "Access your project portal, review tasks and invoices, and communicate with your agency.",
    icon: User,
    badge: null,
    features: [
      { icon: CheckCircle2, text: "Tasks & project updates" },
      { icon: FileText, text: "Invoices & documents" },
      { icon: MessageSquare, text: "Direct messaging" },
    ],
    badgeColor: null,
  },
];

export default function RoleSelector({
  selected,
  onSelect,
}: RoleSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {roles.map((role) => {
        const Icon = role.icon;
        const isSelected = selected === role.id;

        return (
          <motion.button
            key={role.id}
            type="button"
            onClick={() => onSelect(role.id)}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            transition={{
              duration: 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`
              relative overflow-hidden rounded-2xl border p-5 text-left
              transition-all duration-300 cursor-pointer
              ${
                isSelected
                  ? "bg-gradient-to-br from-zinc-900 via-zinc-900 to-cyan-950/30 border-cyan-500/25"
                  : "bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.05] hover:border-white/[0.12]"
              }
            `}
            style={
              isSelected
                ? {
                    boxShadow:
                      "0 0 35px rgba(6,182,212,0.08), 0 10px 30px rgba(0,0,0,0.35)",
                  }
                : {}
            }
          >
            {/* Animated border */}
            {isSelected && (
              <motion.div
                layoutId="role-selector-border"
                className="absolute inset-0 rounded-2xl border border-cyan-500/30 pointer-events-none"
                transition={{
                  duration: 0.25,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            )}

            {/* Badge */}
            {role.badge && (
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 mb-3 text-[10px] font-semibold ${role.badgeColor}`}
              >
                {role.badge}
              </span>
            )}

            {/* Icon */}
            <div
              className={`
                w-10 h-10 rounded-xl flex items-center justify-center mb-4
                transition-all duration-300
                ${
                  isSelected
                    ? "bg-cyan-500/10 border border-cyan-500/20"
                    : "bg-white/[0.05] border border-white/[0.07]"
                }
              `}
            >
              <Icon
                className={`w-5 h-5 ${
                  isSelected ? "text-cyan-400" : "text-zinc-500"
                }`}
                strokeWidth={1.8}
              />
            </div>

            {/* Content */}
            <div className="mb-4">
              <h3
                className={`text-base font-semibold mb-1 transition-colors ${
                  isSelected
                    ? "text-white"
                    : "text-zinc-900 dark:text-zinc-200"
                }`}
              >
                {role.title}
              </h3>

              <p className="text-xs text-zinc-500 mb-2">
                {role.subtitle}
              </p>

              <p
                className={`text-[13px] leading-relaxed transition-colors ${
                  isSelected
                    ? "text-zinc-300"
                    : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {role.description}
              </p>
            </div>

            {/* Features */}
            <div className="flex flex-col gap-2 pt-4 border-t border-white/[0.06]">
              {role.features.map(({ icon: FIcon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-2"
                >
                  <FIcon
                    className={`w-3.5 h-3.5 flex-shrink-0 ${
                      isSelected
                        ? "text-cyan-400"
                        : "text-zinc-500"
                    }`}
                    strokeWidth={2}
                  />

                  <span
                    className={`text-xs transition-colors ${
                      isSelected
                        ? "text-zinc-300"
                        : "text-zinc-600 dark:text-zinc-500"
                    }`}
                  >
                    {text}
                  </span>
                </div>
              ))}
            </div>

            {/* Selected indicator */}
            {isSelected && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="absolute top-4 right-4 flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/25"
              >
                <CheckCircle2
                  className="w-3.5 h-3.5 text-cyan-400"
                  strokeWidth={2.5}
                />
              </motion.div>
            )}

            {/* Subtle glow overlay */}
            {isSelected && (
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/[0.02] via-transparent to-cyan-400/[0.03] pointer-events-none" />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
