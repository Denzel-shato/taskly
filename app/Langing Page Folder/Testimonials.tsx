"use client";

import { motion } from "framer-motion";
import { Layers, Receipt, MessageSquare } from "lucide-react";

// Replaces the old testimonials section, which used invented customer
// quotes and made-up adoption numbers (10,000+ teams, $2.1B processed)
// for a product that doesn't have real customers yet. This says what's
// actually true instead: why the app is built the way it is.
const principles = [
  {
    icon: Layers,
    title: "One workspace, not five tools",
    description:
      "Small agencies end up running client work across Notion, Slack, spreadsheets, and email. Taskly puts clients, projects, invoices, and the conversation around them in one place instead.",
    accent: "from-violet-500 to-fuchsia-600",
  },
  {
    icon: Receipt,
    title: "Invoicing that's actually finished",
    description:
      "Not a mockup screen — invoices generate a real PDF and send straight through the client's chat thread, so there's no separate tool to open just to get paid.",
    accent: "from-cyan-500 to-blue-600",
  },
  {
    icon: MessageSquare,
    title: "Messaging tied to the work",
    description:
      "Conversations live on the client and project they're about, with file attachments, instead of a generic inbox that's disconnected from what's actually going on.",
    accent: "from-emerald-500 to-teal-600",
  },
];

const stack = ["Next.js", "Firebase", "TypeScript", "Tailwind CSS"];

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative py-28 px-5 overflow-hidden"
      aria-label="Why we built it this way"
    >
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="badge mb-5 inline-flex">Why we built it this way</span>

          <h2 className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl tracking-tight leading-[1.05] mb-5 text-zinc-900 dark:text-white">
            Built to replace the tool pile.
            <br className="hidden sm:block" />
            Not add to it.
          </h2>

          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto font-body leading-relaxed">
            Taskly is a working product, built end to end — here&apos;s the
            reasoning behind the parts that matter most.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {principles.map(({ icon: Icon, title, description, accent }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="group relative rounded-3xl p-[1px] overflow-hidden"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 45%, rgba(255,255,255,0.06) 100%)",
              }}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/[0.08] via-indigo-500/[0.04] to-fuchsia-500/[0.08]" />
              </div>

              <div className="relative h-full rounded-[22px] bg-[#0b0b11]/95 backdrop-blur-xl p-7 flex flex-col border border-white/[0.04]">
                {/* Icon */}
                <div className="mb-5">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${accent} flex items-center justify-center shadow-lg`}
                  >
                    <Icon className="w-5 h-5 text-white" strokeWidth={2.2} />
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-base font-semibold text-zinc-100 font-display mb-3 group-hover:text-white transition-colors">
                  {title}
                </h3>

                {/* Description */}
                <p className="text-[15px] text-zinc-400 leading-relaxed font-body flex-1 group-hover:text-zinc-300 transition-colors duration-300">
                  {description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Built with */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-20 pt-10 border-t border-white/[0.05] flex flex-col items-center gap-4"
        >
          <span className="text-xs uppercase tracking-[0.15em] text-zinc-600 dark:text-zinc-500 font-body">
            Built with
          </span>
          <div className="flex flex-wrap justify-center gap-3">
            {stack.map((tech) => (
              <span
                key={tech}
                className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-body px-3.5 py-1.5 rounded-full border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.02]"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}