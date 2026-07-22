"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  BarChart3,
  FolderKanban,
  FileStack,
} from "lucide-react";

const features = [
  {
    icon: LayoutDashboard,
    title: "Client Workspace",
    description:
      "Every client gets their own space — projects, invoices, files, and an activity timeline, so nothing lives in a scattered email thread.",
    accent: "from-cyan-400 to-blue-500",
    glow: "rgba(34,211,238,0.12)",
  },
  {
    icon: MessageSquare,
    title: "Real-Time Messaging",
    description:
      "Threaded conversations attached directly to each client, with file attachments, instead of a separate inbox to keep checking.",
    accent: "from-violet-400 to-indigo-500",
    glow: "rgba(129,140,248,0.12)",
  },
  {
    icon: FolderKanban,
    title: "Project Tracking",
    description:
      "See every project's status at a glance, assign your team, and keep a running comment thread on the work as it moves.",
    accent: "from-emerald-400 to-teal-500",
    glow: "rgba(52,211,153,0.12)",
  },
  {
    icon: FileText,
    title: "Invoicing",
    description:
      "Create an invoice, generate a clean PDF, and send it straight through the client's chat — no separate tool to switch to.",
    accent: "from-amber-400 to-orange-500",
    glow: "rgba(251,191,36,0.10)",
  },
  {
    icon: BarChart3,
    title: "Dashboard at a Glance",
    description:
      "Clients, active projects, revenue, and pending invoices, with trend sparklines so you can spot what's changing week to week.",
    accent: "from-rose-400 to-pink-500",
    glow: "rgba(251,113,133,0.10)",
  },
  {
    icon: FileStack,
    title: "Shared Files",
    description:
      "Files shared in a project or a conversation show up in one place per client, so you're not hunting through old messages for them.",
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
    <section
      id="features"
      className="relative py-28 px-5 overflow-hidden"
      aria-label="Features"
    >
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
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight mb-5 text-zinc-900 dark:text-white">
            Built for the way agencies
            <br className="hidden sm:block" /> actually work.
          </h2>
          <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed font-body">
            Clients, projects, invoices, and the conversations around them, kept
            in one place instead of spread across email and spreadsheets.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(
            ({ icon: Icon, title, description, accent, glow }, i) => (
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
                    style={{
                      background: `radial-gradient(ellipse at 30% 30%, ${glow} 0%, transparent 60%)`,
                    }}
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
            )
          )}
        </div>
      </div>
    </section>
  );
}
