"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "We switched from a patchwork of Notion, Slack, and spreadsheets. Taskly replaced all of it. Our clients comment on the professionalism constantly — it's night and day.",
    name: "Priya Chandran",
    title: "Founder, Evoke Studio",
    avatar: "from-violet-500 to-fuchsia-600",
    initials: "PC",
    rating: 5,
    metric: "3x fewer client emails per week",
  },
  {
    quote:
      "The dashboard sold us instantly, but what kept us was the invoicing. Our average collection time went from 22 days down to 6. That alone paid for itself in month one.",
    name: "Marcus Webb",
    title: "Director of Operations, Northvault Agency",
    avatar: "from-cyan-500 to-blue-600",
    initials: "MW",
    rating: 5,
    metric: "74% faster invoice collection",
  },
  {
    quote:
      "I manage 40+ clients and Taskly is the only tool that gives me a real sense of what's healthy and what needs attention. The health score feature is genuinely brilliant.",
    name: "Serena Okafor",
    title: "CEO, Crestline Creative",
    avatar: "from-emerald-500 to-teal-600",
    initials: "SO",
    rating: 5,
    metric: "40 clients managed, zero chaos",
  },
];

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative py-28 px-5 overflow-hidden"
      aria-label="Testimonials"
    >
      {/* Ambient Background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[500px] pointer-events-none opacity-80"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(99,102,241,0.08) 0%, transparent 72%)",
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="badge mb-5 inline-flex">
            Client stories
          </span>

          <h2 className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl tracking-tight gradient-text leading-[1.05] mb-5">
            Agencies love Taskly.
            <br className="hidden sm:block" />
            And so do their clients.
          </h2>

          <p className="text-sm sm:text-base text-zinc-500 max-w-xl mx-auto font-body leading-relaxed">
            Real agencies. Real growth. Real operational clarity.
            See how teams are scaling faster with Taskly.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map(
            (
              { quote, name, title, avatar, initials, rating, metric },
              i
            ) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{
                  y: -6,
                  transition: { duration: 0.2 },
                }}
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
                  {/* Quote Icon */}
                  <div className="mb-5">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                      <Quote className="w-4 h-4 text-indigo-300 group-hover:text-indigo-200 transition-colors" />
                    </div>
                  </div>

                  {/* Stars */}
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: rating }).map((_, j) => (
                      <Star
                        key={j}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>

                  {/* Quote */}
                  <blockquote className="text-[15px] text-zinc-400 leading-relaxed font-body mb-6 flex-1 group-hover:text-zinc-300 transition-colors duration-300">
                    &ldquo;{quote}&rdquo;
                  </blockquote>

                  {/* Metric */}
                  <div className="mb-6">
                    <div className="inline-flex items-center rounded-full px-3 py-2 bg-cyan-400/[0.08] border border-cyan-400/[0.14]">
                      <span className="text-[11px] tracking-wide font-semibold uppercase text-cyan-300">
                        {metric}
                      </span>
                    </div>
                  </div>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-5 border-t border-white/[0.05]">
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatar} flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-black/20`}
                    >
                      {initials}
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-zinc-100 font-display">
                        {name}
                      </div>

                      <div className="text-xs text-zinc-500 font-body mt-0.5">
                        {title}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          )}
        </div>

        {/* Bottom stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 pt-14 border-t border-white/[0.05]"
        >
          {[
            { value: "10,000+", label: "Teams worldwide" },
            { value: "98%", label: "Retention rate" },
            { value: "$2.1B", label: "Invoices processed" },
            { value: "4.9 / 5", label: "Average rating" },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="font-display font-extrabold text-3xl sm:text-4xl accent-gradient mb-2 tracking-tight">
                {value}
              </div>

              <div className="text-xs sm:text-sm text-zinc-600 font-body">
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}