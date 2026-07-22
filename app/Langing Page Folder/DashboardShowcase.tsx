"use client";

// app/Landing Page Folder/DashboardShowcase.tsx
//
// UPDATED: Aligned with the actual built dashboard UI.
// The mockup now reflects the real app: sidebar nav, hero greeting,
// stat cards with sparklines, recent clients table, and mini calendar.
// Logo updated to a premium monogram style. All data is illustrative.
//
// Outer landing-page chrome around this mockup (ambient glows, copy)
// has been cleaned up separately — the dashboard preview itself is
// untouched.

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  FileText,
  MessageSquare,
  FileStack,
  CalendarDays,
  Settings,
  Bell,
  Search,
  Plus,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  ArrowUpRight,
  LogOut,
} from "lucide-react";

/* ─── Sparkline chart component ─── */

function Sparkline({
  data,
  color = "#22d3ee",
}: {
  data: number[];
  color?: string;
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 100;
  const height = 40;
  const padding = 2;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
    const y = height - padding - ((v - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });

  const areaPoints =
    `${points[0].split(",")[0]},${height} ` +
    points.join(" ") +
    ` ${points[points.length - 1].split(",")[0]},${height}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient
          id={`grad-${color.replace("#", "")}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={areaPoints}
        fill={`url(#grad-${color.replace("#", "")})`}
      />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* ─── Taskly Logo (exact match) ─── */

function TasklyLogo() {
  return (
    <div className="relative w-9 h-9 rounded-2xl overflow-hidden flex-shrink-0">
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <defs>
          <linearGradient
            id="tasklyGradientNav"
            x1="0"
            y1="0"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#38BDF8" />
            <stop offset="0.55" stopColor="#2563EB" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        <rect width="48" height="48" rx="14" fill="url(#tasklyGradientNav)" />

        <path d="M14 15H34V20H27V34H21V20H14V15Z" fill="#07111F" />

        <path d="M27 20L34 27V34H27V20Z" fill="#FFFFFF" opacity="0.08" />
      </svg>
    </div>
  );
}

/* ─── Demo data ─── */

const statCards = [
  {
    label: "Total Clients",
    value: "2",
    sublabel: "New",
    icon: Users,
    iconBg: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
    data: [1, 1, 1, 1, 1, 2, 2],
    sparkColor: "#22d3ee",
  },
  {
    label: "Active Projects",
    value: "2",
    sublabel: "New",
    icon: FolderKanban,
    iconBg: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
    data: [0, 0, 1, 1, 1, 2, 2],
    sparkColor: "#22d3ee",
  },
  {
    label: "Revenue (MTD)",
    value: "US$1,600.00",
    sublabel: "New",
    icon: FileText,
    iconBg: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
    data: [0, 200, 400, 600, 800, 1200, 1600],
    sparkColor: "#22d3ee",
  },
  {
    label: "Pending Invoices",
    value: "10",
    sublabel: "New",
    icon: FileStack,
    iconBg: "bg-cyan-500/10",
    iconColor: "text-cyan-400",
    data: [2, 3, 4, 5, 6, 8, 10],
    sparkColor: "#22d3ee",
  },
];

const recentClients = [
  {
    name: "Sophia",
    email: "sophia@gmail.com",
    initials: "so",
    avatarColor: "bg-gradient-to-br from-blue-500 to-cyan-400",
    company: "The Meridian",
    status: "Active",
    joined: "Jul 3, 2026",
  },
  {
    name: "Marcus Chen",
    email: "marcus@novalabs.io",
    initials: "MC",
    avatarColor: "bg-gradient-to-br from-violet-500 to-fuchsia-500",
    company: "Nova Labs",
    status: "Active",
    joined: "Jul 1, 2026",
  },
  {
    name: "Elena Vasquez",
    email: "elena@stellarworks.com",
    initials: "EV",
    avatarColor: "bg-gradient-to-br from-emerald-500 to-teal-400",
    company: "Stellarworks",
    status: "Pending",
    joined: "Jun 28, 2026",
  },
  {
    name: "James Whitfield",
    email: "james@acme.corp",
    initials: "JW",
    avatarColor: "bg-gradient-to-br from-amber-500 to-orange-500",
    company: "Acme Corporation",
    status: "Active",
    joined: "Jun 25, 2026",
  },
  {
    name: "Aisha Patel",
    email: "aisha@meridianco.com",
    initials: "AP",
    avatarColor: "bg-gradient-to-br from-rose-500 to-pink-500",
    company: "Meridian Co.",
    status: "Active",
    joined: "Jun 20, 2026",
  },
];

// July 2026 calendar data
const calendarDays = [
  { day: 1, current: true },
  { day: 2, current: true },
  { day: 3, current: true, hasEvent: true },
  { day: 4, current: true },
  { day: 5, current: true },
  { day: 6, current: true },
  { day: 7, current: true },
  { day: 8, current: true },
  { day: 9, current: true },
  { day: 10, current: true },
  { day: 11, current: true, isToday: true },
  { day: 12, current: true },
  { day: 13, current: true },
  { day: 14, current: true },
  { day: 15, current: true },
  { day: 16, current: true },
  { day: 17, current: true },
  { day: 18, current: true },
  { day: 19, current: true },
  { day: 20, current: true },
  { day: 21, current: true },
  { day: 22, current: true },
  { day: 23, current: true },
  { day: 24, current: true },
  { day: 25, current: true },
  { day: 26, current: true },
  { day: 27, current: true },
  { day: 28, current: true },
  { day: 29, current: true },
  { day: 30, current: true },
  { day: 31, current: true },
];

const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

/* ─── Dashboard UI ─── */
// This is the actual product preview — its blue/cyan accents are the
// real app's palette and are intentionally kept as-is.

function DashboardUI() {
  return (
    <div className="flex h-full text-white overflow-hidden bg-[#0a0a0f]">
      {/* ── Sidebar ── */}
      <nav
        className="hidden lg:flex flex-col w-[220px] bg-[#0c0c12] border-r border-white/[0.04] flex-shrink-0"
        aria-label="Sidebar"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5">
          <TasklyLogo />
          <span className="text-[15px] font-semibold tracking-tight text-white">
            Taskly
          </span>
        </div>

        {/* Nav items */}
        <div className="px-3 space-y-0.5 mt-1">
          {[
            { icon: LayoutDashboard, label: "Dashboard", active: true },
            { icon: Users, label: "Clients" },
            { icon: FolderKanban, label: "Projects" },
            { icon: FileText, label: "Invoices" },
            { icon: MessageSquare, label: "Messages" },
            { icon: FileStack, label: "Documents" },
            { icon: CalendarDays, label: "Calendar" },
          ].map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium cursor-default transition-colors ${
                active
                  ? "bg-cyan-500/10 text-cyan-400"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03]"
              }`}
            >
              <Icon
                className="w-[18px] h-[18px] flex-shrink-0"
                strokeWidth={1.5}
              />
              {label}
            </div>
          ))}
        </div>

        {/* Bottom section */}
        <div className="mt-auto px-3 pb-4">
          <div className="border-t border-white/[0.04] pt-3 mb-2">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03] cursor-default transition-colors">
              <Settings
                className="w-[18px] h-[18px] flex-shrink-0"
                strokeWidth={1.5}
              />
              Settings
            </div>
          </div>

          {/* User profile */}
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[11px] font-bold">DS</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] text-zinc-200 font-medium truncate">
                Denzel Shato
              </div>
              <div className="text-[11px] text-zinc-600 truncate">
                shatongonidzashe8@g...
              </div>
            </div>
            <LogOut
              className="w-4 h-4 text-zinc-600 flex-shrink-0"
              strokeWidth={1.5}
            />
          </div>
        </div>
      </nav>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-white/[0.04]">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-zinc-500">Home</span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-700" />
            <span className="text-[13px] text-zinc-300 font-medium">
              Dashboard
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2 min-w-[240px]">
              <Search className="w-4 h-4 text-zinc-600" strokeWidth={1.5} />
              <span className="text-[13px] text-zinc-600">
                Search clients, projects...
              </span>
              <span className="ml-auto text-[11px] text-zinc-700 border border-white/[0.08] rounded px-1.5 py-0.5">
                ⌘K
              </span>
            </div>

            {/* Notification */}
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center cursor-default hover:bg-white/[0.05] transition-colors">
                <Bell
                  className="w-[18px] h-[18px] text-zinc-500"
                  strokeWidth={1.5}
                />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-cyan-400 text-[9px] flex items-center justify-center text-[#0a0a0f] font-bold">
                3
              </span>
            </div>

            {/* Quick add */}
            <button className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-[13px] font-medium px-4 py-2 rounded-lg transition-all shadow-lg shadow-cyan-500/10">
              <Plus className="w-4 h-4" strokeWidth={2} />
              Quick add
            </button>

            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[11px] font-bold">DS</span>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Hero greeting card */}
          <div className="mx-5 mt-5 mb-5">
            <div className="relative rounded-2xl bg-gradient-to-br from-[#111118] to-[#0d0d14] border border-white/[0.05] overflow-hidden p-8">
              {/* Subtle glow */}
              <div
                className="absolute top-0 right-0 w-[300px] h-[300px] pointer-events-none"
                style={{
                  background:
                    "radial-gradient(circle at 70% 30%, rgba(34,211,238,0.06) 0%, transparent 60%)",
                }}
              />

              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-[2px] bg-cyan-400 rounded-full" />
                    <span className="text-[11px] font-medium text-zinc-500 tracking-[0.15em] uppercase">
                      Company Dashboard
                    </span>
                  </div>
                  <h1 className="text-3xl font-bold text-white mb-2">
                    Good morning, Denzel!
                  </h1>
                  <p className="text-[14px] text-zinc-500">
                    Here&apos;s what&apos;s happening with your business today.
                  </p>
                </div>

                {/* Decorative 3D S */}
                <div className="w-[140px] h-[140px] rounded-full bg-gradient-to-br from-[#0a0a12] to-[#11111a] border border-white/[0.06] flex items-center justify-center flex-shrink-0 shadow-2xl">
                  <svg viewBox="0 0 100 100" className="w-[100px] h-[100px]">
                    <defs>
                      <linearGradient
                        id="sGrad1"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="50%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                      <linearGradient
                        id="sGrad2"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#ec4899" />
                        <stop offset="50%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M75 25 C 55 15, 25 25, 25 45 C 25 60, 45 65, 55 70 C 65 75, 70 80, 60 85 C 50 90, 30 85, 20 75"
                      fill="none"
                      stroke="url(#sGrad1)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M75 25 C 85 30, 90 40, 80 50 C 70 60, 50 55, 40 50"
                      fill="none"
                      stroke="url(#sGrad2)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Stat cards */}
          <div className="mx-5 mb-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {statCards.map(
              ({
                label,
                value,
                sublabel,
                icon: Icon,
                iconBg,
                iconColor,
                data,
                sparkColor,
              }) => (
                <div
                  key={label}
                  className="relative rounded-xl bg-[#0f0f16] border border-white/[0.05] p-5 overflow-hidden group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}
                    >
                      <Icon
                        className={`w-5 h-5 ${iconColor}`}
                        strokeWidth={1.5}
                      />
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
                      <ArrowUpRight className="w-3 h-3" />
                      {sublabel}
                    </div>
                  </div>

                  <div className="text-2xl font-bold text-white mb-1">
                    {value}
                  </div>
                  <div className="text-[13px] text-zinc-500 mb-4">{label}</div>

                  {/* Sparkline */}
                  <div className="h-10 -mx-1">
                    <Sparkline data={data} color={sparkColor} />
                  </div>
                </div>
              )
            )}
          </div>

          {/* Bottom row: Clients table + Calendar */}
          <div className="mx-5 mb-5 grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
            {/* Recent Clients table */}
            <div className="rounded-xl bg-[#0f0f16] border border-white/[0.05] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.04]">
                <h3 className="text-[14px] font-semibold text-white">
                  Recent Clients
                </h3>
                <button className="text-[13px] text-cyan-400 hover:text-cyan-300 font-medium transition-colors">
                  View all
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full" role="table">
                  <thead>
                    <tr className="border-b border-white/[0.03]">
                      {["Client", "Company", "Status", "Joined", "Action"].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-5 py-3 text-left text-[11px] font-medium text-zinc-600 uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {recentClients.map(
                      ({
                        name,
                        email,
                        initials,
                        avatarColor,
                        company,
                        status,
                        joined,
                      }) => (
                        <tr
                          key={name}
                          className="border-b border-white/[0.02] hover:bg-white/[0.015] transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-full ${avatarColor} flex items-center justify-center flex-shrink-0`}
                              >
                                <span className="text-white text-[11px] font-bold uppercase">
                                  {initials}
                                </span>
                              </div>
                              <div>
                                <div className="text-[13px] font-medium text-zinc-200">
                                  {name}
                                </div>
                                <div className="text-[12px] text-zinc-600">
                                  {email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-[13px] text-zinc-400">
                            {company}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-full ${
                                status === "Active"
                                  ? "bg-emerald-400/10 text-emerald-400"
                                  : "bg-amber-400/10 text-amber-400"
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-[13px] text-zinc-500">
                            {joined}
                          </td>
                          <td className="px-5 py-3.5">
                            <button className="text-[13px] text-zinc-500 hover:text-zinc-300 transition-colors">
                              •••
                            </button>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mini Calendar */}
            <div className="rounded-xl bg-[#0f0f16] border border-white/[0.05] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.04]">
                <h3 className="text-[14px] font-semibold text-white">
                  July 2026
                </h3>
                <div className="flex items-center gap-1">
                  <button className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-center hover:bg-white/[0.06] transition-colors">
                    <ChevronLeft
                      className="w-3.5 h-3.5 text-zinc-500"
                      strokeWidth={2}
                    />
                  </button>
                  <button className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-center hover:bg-white/[0.06] transition-colors">
                    <ChevronRight
                      className="w-3.5 h-3.5 text-zinc-500"
                      strokeWidth={2}
                    />
                  </button>
                </div>
              </div>

              <div className="p-4">
                {/* Week headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {weekDays.map((d, index) => (
                    <div
                      key={index}
                      className="text-center text-[11px] font-medium text-zinc-600 py-1.5"
                    >
                      {d}
                    </div>
                  ))}
                </div>

                {/* Days */}
                <div className="grid grid-cols-7 gap-1">
                  {/* Empty cells for days before July 1, 2026 (Wednesday) */}
                  <div className="aspect-square" />
                  <div className="aspect-square" />
                  <div className="aspect-square" />

                  {calendarDays.map(({ day, current, hasEvent, isToday }) => (
                    <div
                      key={day}
                      className={`relative aspect-square flex items-center justify-center rounded-lg text-[13px] font-medium cursor-default transition-colors ${
                        isToday
                          ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                          : hasEvent
                          ? "text-zinc-300 hover:bg-white/[0.05]"
                          : "text-zinc-500 hover:bg-white/[0.03]"
                      }`}
                    >
                      {day}
                      {hasEvent && (
                        <div className="absolute bottom-1 w-1 h-1 rounded-full bg-cyan-400" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main export ─── */

export default function DashboardShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section
      id="dashboard"
      ref={ref}
      className="relative py-28 px-5 overflow-hidden"
      aria-label="Dashboard showcase"
    >
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <span className="badge mb-5 inline-flex">Dashboard preview</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight mb-5 text-zinc-900 dark:text-white">
            Every client, project, and invoice.
            <br className="hidden sm:block" /> One dashboard.
          </h2>
          <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed font-body">
            Track client status, project progress, and invoices in one place —
            with messaging and file sharing built in, so conversations stay
            attached to the work they're about.
          </p>
        </motion.div>

        {/* Mac browser frame */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          {/* Browser frame */}
          <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/40">
            {/* Chrome bar */}
            <div className="bg-[#0f0f16] border-b border-white/[0.06] px-5 py-3 flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/50" />
                <span className="w-3 h-3 rounded-full bg-amber-500/50" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/50" />
              </div>
              <div className="flex-1 max-w-[320px] mx-auto">
                <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-1.5">
                  <svg
                    className="w-3.5 h-3.5 text-zinc-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 018 0v4" />
                  </svg>
                  <span className="text-[11px] text-zinc-600 flex-1">
                    app.taskly.io/dashboard
                  </span>
                </div>
              </div>
            </div>

            {/* Dashboard UI */}
            <div className="h-[520px] sm:h-[600px]">
              <DashboardUI />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
