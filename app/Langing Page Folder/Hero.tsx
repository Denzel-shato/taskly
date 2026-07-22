"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Users, Receipt, MessageSquare } from "lucide-react";
import DashboardShowcase from "./DashboardShowcase";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

// What the product actually does today — replaces the old "no credit
// card / 14-day trial / cancel anytime" row, which implied a billing
// system that was never built.
const featureChips = [
  { icon: Users, text: "Client & project management" },
  { icon: Receipt, text: "Real invoicing, real PDFs" },
  { icon: MessageSquare, text: "Real-time messaging" },
];

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex flex-col items-center justify-center pt-28 pb-20 px-5 overflow-hidden"
      aria-label="Hero"
    >
      {/* ── Content ── */}
      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="relative z-10 max-w-4xl mx-auto text-center"
      >
        {/* Badge */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-6"
        >
          <span className="badge">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse block" />
            Now in public beta
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="font-display font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-[80px] leading-[1.05] tracking-tight mb-6"
        >
          <span className="gradient-text">Run your agency.</span>
          <br />
          <span className="accent-gradient">Impress your clients.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={fadeUp}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10 font-body"
        >
          Taskly brings client relationships, projects, invoicing, and messaging
          into one workspace — so you stop juggling spreadsheets and email
          threads, and your clients get a real place to see what&apos;s going
          on.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14"
        >
          <Link
            href="/auth/signup"
            className="group flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#07070b] bg-cyan-400 hover:bg-cyan-300 transition-all duration-200 glow-button font-body"
          >
            Start for free
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            href="#dashboard"
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-300 border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.03] dark:bg-white/[0.03] hover:bg-black/[0.06] dark:hover:bg-white/[0.06] hover:text-zinc-900 dark:hover:text-white transition-all duration-200 font-body"
          >
            See it in action
          </Link>
        </motion.div>

        {/* What it actually does */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          {featureChips.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-500 font-body"
            >
              <Icon className="w-3.5 h-3.5 text-cyan-400" />
              {text}
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Dashboard mockup ── */}
    </section>
  );
}
