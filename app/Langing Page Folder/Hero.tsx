"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  FileText,
  BarChart3,
  Users,
  Bell,
  Search,
  LayoutDashboard,
  Settings,
  ChevronRight,
  TrendingUp,
  Clock,
  Star,
  Circle,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

/* ─────────── Mini dashboard components ─────────── */

function DashboardMockup() {
  return (
    <div className="w-full rounded-xl overflow-hidden border border-white/[0.07] bg-[#0c0c12] shadow-2xl shadow-black/60">
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 py-3 bg-[#101016] border-b border-white/[0.06]">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
        <div className="flex-1 mx-4">
          <div className="max-w-[180px] mx-auto h-5 rounded-md bg-white/[0.05] flex items-center justify-center px-3">
            <span className="text-[9px] text-zinc-600">app.taskly.io/dashboard</span>
          </div>
        </div>
      </div>

      <div className="flex h-[320px] sm:h-[380px]">
        {/* Sidebar */}
        <div className="hidden sm:flex flex-col w-[160px] bg-[#0a0a10] border-r border-white/[0.05] p-3 gap-1 flex-shrink-0">
          <div className="flex items-center gap-2 px-2 py-1.5 mb-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-cyan-400 to-indigo-500 flex-shrink-0" />
            <span className="text-[10px] font-display font-bold text-white">Taskly</span>
          </div>
          {[
            { icon: LayoutDashboard, label: "Overview", active: true },
            { icon: Users, label: "Clients", active: false },
            { icon: CheckCircle2, label: "Tasks", active: false },
            { icon: FileText, label: "Invoices", active: false },
            { icon: MessageSquare, label: "Messages", active: false },
            { icon: BarChart3, label: "Analytics", active: false },
          ].map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-md ${
                active
                  ? "bg-cyan-400/10 text-cyan-400"
                  : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              <Icon className="w-3 h-3 flex-shrink-0" />
              <span className="text-[9px] font-medium">{label}</span>
            </div>
          ))}
          <div className="mt-auto flex items-center gap-2 px-2 py-1.5">
            <Settings className="w-3 h-3 text-zinc-700" />
            <span className="text-[9px] text-zinc-700">Settings</span>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 p-4 overflow-hidden">
          {/* Header row */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] text-zinc-500 mb-0.5">Good morning</div>
              <div className="text-xs font-display font-bold text-white">
                Client Overview
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                <Search className="w-2.5 h-2.5 text-zinc-600" />
              </div>
              <div className="relative">
                <div className="w-5 h-5 rounded-md bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                  <Bell className="w-2.5 h-2.5 text-zinc-600" />
                </div>
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </div>
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500" />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { label: "Active Clients", value: "48", change: "+12%", up: true },
              { label: "Open Tasks", value: "127", change: "-8%", up: false },
              { label: "Revenue", value: "$92k", change: "+31%", up: true },
            ].map(({ label, value, change, up }) => (
              <div
                key={label}
                className="bg-white/[0.03] border border-white/[0.05] rounded-lg p-2"
              >
                <div className="text-[8px] text-zinc-600 mb-1">{label}</div>
                <div className="text-xs font-display font-bold text-white">{value}</div>
                <div
                  className={`text-[8px] font-medium mt-0.5 ${
                    up ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {change}
                </div>
              </div>
            ))}
          </div>

          {/* Progress bars */}
          <div className="mb-4">
            <div className="text-[9px] text-zinc-500 mb-2 font-medium">Project Health</div>
            {[
              { name: "Acme Corp Rebrand", progress: 78, status: "On track" },
              { name: "Nova SaaS Launch", progress: 45, status: "In review" },
              { name: "Stellarworks Site", progress: 92, status: "Final pass" },
            ].map(({ name, progress, status }) => (
              <div key={name} className="flex items-center gap-2 mb-1.5">
                <div className="flex-1">
                  <div className="flex justify-between mb-0.5">
                    <span className="text-[8px] text-zinc-400">{name}</span>
                    <span className="text-[8px] text-zinc-600">{progress}%</span>
                  </div>
                  <div className="stat-bar">
                    <div
                      className="stat-bar-fill transition-all duration-1000"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent tasks */}
          <div>
            <div className="text-[9px] text-zinc-500 mb-2 font-medium">Recent Tasks</div>
            {[
              { task: "Design system audit", done: true, avatar: "from-violet-500 to-fuchsia-500" },
              { task: "Invoice #1042 sent", done: true, avatar: "from-cyan-500 to-blue-500" },
              { task: "Q4 strategy deck", done: false, avatar: "from-amber-500 to-orange-500" },
            ].map(({ task, done, avatar }) => (
              <div key={task} className="flex items-center gap-2 py-1">
                <div
                  className={`w-3 h-3 rounded-full flex-shrink-0 flex items-center justify-center ${
                    done
                      ? "bg-emerald-400/20 border border-emerald-400/40"
                      : "bg-white/[0.04] border border-white/[0.08]"
                  }`}
                >
                  {done && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block" />
                  )}
                </div>
                <span
                  className={`text-[8px] flex-1 ${
                    done ? "line-through text-zinc-600" : "text-zinc-400"
                  }`}
                >
                  {task}
                </span>
                <div
                  className={`w-3 h-3 rounded-full bg-gradient-to-br ${avatar} flex-shrink-0`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative min-h-screen flex flex-col items-center justify-center pt-28 pb-20 px-5 overflow-hidden noise"
      aria-label="Hero"
    >
      {/* ── Background layers ── */}
      <div className="absolute inset-0 grid-bg opacity-100" />

      {/* Glow orbs */}
      <motion.div
        style={{ y }}
        className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full animate-pulse-glow pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(34,211,238,0.10) 0%, rgba(129,140,248,0.06) 50%, transparent 70%)",
        }}
      />
      <div
        className="absolute top-[30%] right-[-15%] w-[500px] h-[500px] rounded-full pointer-events-none opacity-30"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(129,140,248,0.15) 0%, transparent 60%)",
        }}
      />
      <div
        className="absolute bottom-0 left-[-10%] w-[400px] h-[400px] rounded-full pointer-events-none opacity-20"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(34,211,238,0.1) 0%, transparent 60%)",
        }}
      />

      {/* Vignette fade at bottom */}
      {/* <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#07070b] to-transparent pointer-events-none" /> */}

      {/* ── Content ── */}
      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="relative z-10 max-w-4xl mx-auto text-center"
      >
        {/* Badge */}
        <motion.div variants={fadeUp} transition={{ duration: 0.6 }} className="flex justify-center mb-6">
          <span className="badge">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse block" />
            Now in public beta — free for 3 months
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="font-display font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-[80px] leading-[1.05] tracking-tight mb-6"
        >
          <span className="gradient-text">The client portal</span>
          <br />
          <span className="accent-gradient">your team deserves.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          variants={fadeUp}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10 font-body"
        >
          Tasky replaces scattered emails, spreadsheets, and Notion docs with one
          unified workspace — built for agencies who want clients to feel taken care of.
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
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-medium text-zinc-300 border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:text-white transition-all duration-200 font-body"
          >
            See it in action
          </Link>
        </motion.div>

        {/* Social proof chips */}
        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          {[
            "No credit card required",
            "14-day free trial",
            "Cancel anytime",
          ].map((text) => (
            <div key={text} className="flex items-center gap-1.5 text-xs text-zinc-500 font-body">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              {text}
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Dashboard mockup ── */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-4xl mx-auto animate-float-y"
      >
        {/* Glow behind mockup */}
        <div
          className="absolute -inset-x-8 -top-8 -bottom-4 rounded-3xl pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(34,211,238,0.07) 0%, transparent 70%)",
          }}
        />
        <DashboardMockup />
      </motion.div>
    </section>
  );
}
