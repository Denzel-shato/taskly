"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function FinalCTA() {
  return (
    <section
      className="relative py-32 px-5 overflow-hidden"
      aria-label="Call to action"
    >
      {/* Background grid */}
      <div className="absolute inset-0 grid-bg opacity-[0.03]" />

      {/* Top divider */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <div className="relative z-10 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[32px] border border-white/[0.08] bg-[#0b0b11]/95 backdrop-blur-xl px-8 py-16 sm:px-14 sm:py-20 text-center shadow-2xl shadow-black/30"
        >
          {/* Subtle gradient accent */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/[0.04] via-transparent to-violet-500/[0.05]" />
          </div>

          {/* Small glow line */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

          <div className="relative z-10">
            {/* Badge */}
            <span className="badge mb-7 inline-flex">
              Get started today
            </span>

            {/* Heading */}
            <h2 className="font-display text-white font-extrabold text-4xl sm:text-5xl md:text-6xl leading-[1.02] tracking-tight mb-6">
              <span className="gradient-text">
                Your clients expect
              </span>

              <br />

              <span className="text-white">
                more than spreadsheets.
              </span>
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed mb-10 max-w-2xl mx-auto font-body">
              Join thousands of agencies using Taskly to deliver a
              modern client experience, streamline operations,
              and scale without the chaos.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-semibold text-[#07070b] bg-cyan-400 hover:bg-cyan-300 transition-all duration-300 shadow-lg shadow-cyan-500/20 font-body"
              >
                Start your free trial

                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/demo"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-2xl text-sm font-medium text-zinc-300 border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05] hover:text-white transition-all duration-300 font-body"
              >
                Book a demo
              </Link>
            </div>

            {/* Bottom note */}
            <p className="mt-6 text-xs text-zinc-600 font-body">
              No credit card required · 14-day free trial · Cancel anytime
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}