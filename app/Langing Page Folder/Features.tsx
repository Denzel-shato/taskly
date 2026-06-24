"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  BarChart3,
  ShieldCheck,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: LayoutDashboard,
    title: "Unified Client Portal",
    description:
      "Give every client a branded, white-labeled portal. Files, tasks, invoices, and updates — all in one place they'll actually check.",
    accent: "from-cyan-400 to-blue-500",
    glow: "rgba(34,211,238,0.12)",
  },
  {
    icon: MessageSquare,
    title: "Real-Time Messaging",
    description:
      "Replace endless email threads with contextual, threaded conversations attached directly to projects and tasks.",
    accent: "from-violet-400 to-indigo-500",
    glow: "rgba(129,140,248,0.12)",
  },
  {
    icon: FileText,
    title: "Smart Invoicing",
    description:
      "Create, send, and track invoices in minutes. Automated reminders, Stripe integration, and instant payment status.",
    accent: "from-emerald-400 to-teal-500",
    glow: "rgba(52,211,153,0.12)",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    description:
      "Track revenue, task completion, client satisfaction, and team performance with a real-time analytics dashboard.",
    accent: "from-amber-400 to-orange-500",
    glow: "rgba(251,191,36,0.10)",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Security",
    description:
      "SOC 2 Type II compliant. End-to-end encryption, role-based access control, and audit logs for every action.",
    accent: "from-rose-400 to-pink-500",
    glow: "rgba(251,113,133,0.10)",
  },
  {
    icon: Zap,
    title: "Automation Engine",
    description:
      "Set triggers and actions to automate repetitive work. Auto-assign tasks, send reminders, update statuses — no code needed.",
    accent: "from-cyan-300 to-violet-500",
    glow: "rgba(34,211,238,0.10)",
  },
];

const cardVariants = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
};

export default function Features() {
  return (
    <section id="features" className="relative py-28 px-5 overflow-hidden" aria-label="Features">
      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(129,140,248,0.05) 0%, transparent 65%)",
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="badge mb-5 inline-flex">Everything you need</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl gradient-text leading-tight mb-5">
            Built for the way agencies
            <br className="hidden sm:block" /> actually work.
          </h2>
          <p className="text-base text-zinc-500 max-w-xl mx-auto leading-relaxed font-body">
            Purpose-built features that reduce client friction, eliminate tool sprawl,
            and give your team one source of truth for every project.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, description, accent, glow }, i) => (
            <motion.div
              key={title}
              variants={cardVariants}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="group relative rounded-2xl p-px overflow-hidden cursor-default"
              style={{
                background: `linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))`,
              }}
            >
              {/* Inner card */}
              <div className="relative rounded-[15px] bg-[#0c0c12] p-6 h-full">
                {/* Hover glow */}
                <div
                  className="absolute inset-0 rounded-[15px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 30% 30%, ${glow} 0%, transparent 60%)` }}
                />

                {/* Icon */}
                <div className="relative mb-5">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${accent} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="w-5 h-5 text-white" strokeWidth={2.2} />
                </div>
                </div>

                {/* Text */}
                <h3 className="font-display font-bold text-base text-zinc-100 mb-2 group-hover:text-white transition-colors">
                  {title}
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed font-body group-hover:text-zinc-400 transition-colors">
                  {description}
                </p>

                {/* Bottom shimmer line */}
                <div
                  className={`absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r ${accent} opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
