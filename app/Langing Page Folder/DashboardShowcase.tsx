"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  LayoutDashboard,
  Users,
  CheckCircle2,
  FileText,
  MessageSquare,
  BarChart3,
  Bell,
  Search,
  Settings,
  Plus,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Star,
  Clock,
  ArrowUpRight,
} from "lucide-react";

/* ─── Inline dashboard UI ─── */

function MiniChart({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * 100},${100 - (v / max) * 80}`)
    .join(" ");

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const revenueData = [42, 58, 45, 70, 65, 82, 78, 91, 84, 96, 88, 104];
const taskData = [20, 35, 28, 45, 38, 52, 48, 60, 55, 68, 72, 80];

const clients = [
  { name: "Acme Corporation", initials: "AC", color: "from-cyan-500 to-blue-600", status: "Active", health: 92, revenue: "$4,200", tasks: 8 },
  { name: "Nova Labs", initials: "NL", color: "from-violet-500 to-purple-600", status: "Review", health: 74, revenue: "$2,800", tasks: 14 },
  { name: "Stellarworks", initials: "SW", color: "from-emerald-500 to-teal-600", status: "Active", health: 88, revenue: "$6,100", tasks: 5 },
  { name: "Meridian Co.", initials: "MC", color: "from-amber-500 to-orange-600", status: "Active", health: 96, revenue: "$3,450", tasks: 3 },
];

const tasks = [
  { label: "Finalize brand guidelines", client: "Acme Corp", due: "Today", priority: "high", done: false },
  { label: "Review Q4 invoice #1048", client: "Nova Labs", due: "Tomorrow", priority: "med", done: false },
  { label: "Upload final assets", client: "Stellarworks", due: "Nov 14", priority: "low", done: true },
  { label: "Strategy kickoff deck", client: "Meridian Co.", due: "Nov 15", priority: "high", done: false },
];

function DashboardUI() {
  return (
    <div className="flex h-full text-white overflow-hidden bg-[#09090d]">
      {/* Sidebar */}
      <nav className="hidden lg:flex flex-col w-[180px] bg-[#060609] border-r border-white/[0.05] p-3 flex-shrink-0" aria-label="Sidebar">
        <div className="flex items-center gap-2 px-2 py-2 mb-4">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 flex-shrink-0" />
          <span className="text-sm font-display font-bold">Taskly</span>
        </div>

        <div className="space-y-0.5 flex-1">
          {[
            { icon: LayoutDashboard, label: "Overview", active: true },
            { icon: Users, label: "Clients" },
            { icon: CheckCircle2, label: "Tasks" },
            { icon: FileText, label: "Invoices" },
            { icon: MessageSquare, label: "Messages" },
            { icon: BarChart3, label: "Analytics" },
          ].map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium cursor-default ${
                active
                  ? "bg-cyan-400/10 text-cyan-400"
                  : "text-zinc-600 hover:text-zinc-400 hover:bg-white/[0.03]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              {label}
            </div>
          ))}
        </div>

        <div className="space-y-1 border-t border-white/[0.05] pt-3 mt-3">
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-zinc-700 cursor-default">
            <Settings className="w-3.5 h-3.5" />
            Settings
          </div>
          <div className="flex items-center gap-2 px-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0" />
            <div>
              <div className="text-[10px] text-zinc-300 font-medium">Jordan Lee</div>
              <div className="text-[9px] text-zinc-600">Agency Pro</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.05]">
          <div>
            <h2 className="text-sm font-display font-bold text-white">Client Overview</h2>
            <p className="text-[10px] text-zinc-600">Monday, November 11 · Agency dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] rounded-lg px-3 py-1.5">
              <Search className="w-3 h-3 text-zinc-600" />
              <span className="text-[10px] text-zinc-600">Search...</span>
            </div>
            <div className="relative">
              <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                <Bell className="w-3.5 h-3.5 text-zinc-500" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 text-[8px] flex items-center justify-center text-[#07070b] font-bold">3</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Stats row */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              { label: "Total Revenue", value: "$92,410", delta: "+28.4%", up: true, data: revenueData },
              { label: "Active Clients", value: "48", delta: "+4 this month", up: true, data: [10,12,14,18,16,20,22,24] },
              { label: "Open Tasks", value: "127", delta: "12 overdue", up: false, data: taskData },
              { label: "Avg. Health Score", value: "87%", delta: "+3 pts", up: true, data: [70,72,75,74,78,80,82,87] },
            ].map(({ label, value, delta, up, data }) => (
              <div key={label} className="bg-white/[0.025] border border-white/[0.05] rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-zinc-600 font-medium">{label}</span>
                  <div className={`flex items-center gap-0.5 text-[9px] font-medium ${up ? "text-emerald-400" : "text-rose-400"}`}>
                    {up ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                    {delta}
                  </div>
                </div>
                <div className="text-base font-display font-bold text-white mb-2">{value}</div>
                <div className="h-8">
                  <MiniChart data={data} />
                </div>
              </div>
            ))}
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4">
            {/* Clients table */}
            <div className="bg-white/[0.025] border border-white/[0.05] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
                <h3 className="text-xs font-display font-semibold text-zinc-300">Active Clients</h3>
                <button className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-medium">
                  View all <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <table className="w-full" role="table">
                <thead>
                  <tr className="border-b border-white/[0.04]">
                    {["Client", "Status", "Health", "Revenue", "Tasks"].map((h) => (
                      <th key={h} className="px-4 py-2 text-left text-[9px] font-medium text-zinc-700 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {clients.map(({ name, initials, color, status, health, revenue, tasks }) => (
                    <tr key={name} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0`}>
                            {initials}
                          </div>
                          <span className="text-[11px] font-medium text-zinc-300">{name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`text-[9px] font-medium px-2 py-0.5 rounded-full ${status === "Active" ? "bg-emerald-400/10 text-emerald-400" : "bg-amber-400/10 text-amber-400"}`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 stat-bar">
                            <div className="stat-bar-fill" style={{ width: `${health}%` }} />
                          </div>
                          <span className="text-[9px] text-zinc-500">{health}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-zinc-300 font-medium">{revenue}</td>
                      <td className="px-4 py-2.5 text-[11px] text-zinc-500">{tasks} open</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tasks panel */}
            <div className="bg-white/[0.025] border border-white/[0.05] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05]">
                <h3 className="text-xs font-display font-semibold text-zinc-300">Upcoming Tasks</h3>
                <button className="w-5 h-5 rounded-md bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
                  <Plus className="w-3 h-3 text-cyan-400" />
                </button>
              </div>
              <div className="p-3 space-y-1.5">
                {tasks.map(({ label, client, due, priority, done }) => (
                  <div
                    key={label}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg ${done ? "opacity-40" : "hover:bg-white/[0.03]"} transition-colors`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center border ${
                      done ? "bg-emerald-400/20 border-emerald-400/40" : "border-white/[0.12]"
                    }`}>
                      {done && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-[10px] font-medium leading-snug mb-0.5 ${done ? "line-through text-zinc-600" : "text-zinc-300"}`}>
                        {label}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-zinc-600">{client}</span>
                        <span className="text-[9px] text-zinc-700">·</span>
                        <span className={`text-[9px] ${due === "Today" ? "text-rose-400" : "text-zinc-600"}`}>{due}</span>
                      </div>
                    </div>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${
                      priority === "high"
                        ? "bg-rose-400/10 text-rose-400"
                        : priority === "med"
                        ? "bg-amber-400/10 text-amber-400"
                        : "bg-zinc-700/40 text-zinc-500"
                    }`}>
                      {priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section
      id="dashboard"
      ref={ref}
      className="relative py-28 px-5 overflow-hidden"
      aria-label="Dashboard showcase"
    >
      {/* Ambient background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(34,211,238,0.05) 0%, transparent 65%)",
        }}
      />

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
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl gradient-text leading-tight mb-5">
            One workspace. Every client.
            <br className="hidden sm:block" /> Total clarity.
          </h2>
          <p className="text-base text-zinc-500 max-w-xl mx-auto leading-relaxed font-body">
            See client health, tasks, invoices, and revenue at a glance. No switching tabs,
            no chasing emails. Just clean, organized signal.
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
          {/* Glow under frame */}
          <div
            className="absolute -inset-4 rounded-3xl pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 80% 50% at 50% 60%, rgba(34,211,238,0.08) 0%, transparent 70%)",
            }}
          />

          {/* Browser frame */}
          <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/70 glow-card">
            {/* Chrome bar */}
            <div className="bg-[#0f0f16] border-b border-white/[0.06] px-5 py-3 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/60" />
                <span className="w-3 h-3 rounded-full bg-amber-500/60" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <div className="flex-1 max-w-[300px] mx-auto">
                <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.06] rounded-md px-3 py-1.5">
                  <svg className="w-3 h-3 text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 018 0v4" />
                  </svg>
                  <span className="text-[10px] text-zinc-600 flex-1">app.taskly.io/dashboard</span>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <div className="w-4 h-4 rounded bg-white/[0.04] flex items-center justify-center">
                  <ArrowUpRight className="w-2.5 h-2.5 text-zinc-700" />
                </div>
              </div>
            </div>

            {/* Dashboard UI */}
            <div className="h-[480px] sm:h-[560px]">
              <DashboardUI />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
