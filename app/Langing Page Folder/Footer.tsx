"use client";

import { motion } from "framer-motion";
import {
  GitBranch,
  X,
  Link2,
} from "lucide-react";

import Link from "next/link";

const links = {
  Product: ["Features", "Dashboard", "Pricing", "Changelog", "Roadmap"],
  Company: ["About", "Blog", "Careers", "Press", "Contact"],
  Legal: ["Privacy", "Terms", "Security", "Cookies"],
  Resources: ["Docs", "API", "Integrations", "Community", "Status"],
};

const socials = [
  { icon: X, href: "https://twitter.com", label: "Twitter / X" },
  { icon: GitBranch, href: "https://github.com", label: "GitHub" },
  { icon: Link2, href: "https://linkedin.com", label: "LinkedIn" },
];

/* Premium Taskly SVG Logo */
function TasklyLogo() {
  return (
    <div className="relative w-10 h-10 rounded-2xl overflow-hidden">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient
            id="tasklyGradient"
            x1="0"
            y1="0"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#22D3EE" />
            <stop offset="0.5" stopColor="#6366F1" />
            <stop offset="1" stopColor="#A855F7" />
          </linearGradient>
        </defs>

        <rect
          width="48"
          height="48"
          rx="14"
          fill="url(#tasklyGradient)"
        />

        {/* Stylized geometric T */}
        <path
          d="M14 15H34V20H27V34H21V20H14V15Z"
          fill="#07070B"
        />

        {/* Accent cut */}
        <path
          d="M27 20L34 27V34H27V20Z"
          fill="#0F172A"
          opacity="0.22"
        />
      </svg>
    </div>
  );
}

export default function Footer() {
  return (
    <footer
      className="relative pt-24 pb-10 px-5 border-t border-white/[0.06]"
      aria-label="Footer"
    >
      {/* Top divider glow */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />

      <div className="max-w-6xl mx-auto">
        {/* Main footer */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,0.7fr)] gap-x-10 gap-y-14 pb-16">
          {/* Brand section */}
          <div className="col-span-2 lg:col-span-1 max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-3 mb-6 group"
              aria-label="Taskly home"
            >
              <TasklyLogo />

              <span className="font-display font-bold text-xl tracking-tight text-white">
                Taskly
              </span>
            </Link>

            <p className="text-sm text-zinc-500 leading-relaxed font-body mb-7">
              The client portal platform built for modern agencies.
              Manage projects, invoices, communication, and client
              relationships from one refined workspace.
            </p>

            {/* Socials */}
            <div className="flex items-center gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-zinc-500 hover:text-white hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300"
                >
                  <Icon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                </Link>
              ))}
            </div>
          </div>

          {/* Navigation */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-zinc-300 mb-5 font-display tracking-tight">
                {category}
              </h4>

              <ul className="space-y-3" role="list">
                {items.map((item) => (
                  <li key={item}>
                    <Link
                      href={`/${item.toLowerCase()}`}
                      className="text-sm text-zinc-500 hover:text-zinc-200 transition-colors duration-200 font-body"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-8 border-t border-white/[0.06]"
        >
          <p className="text-sm text-zinc-600 font-body">
            © {new Date().getFullYear()} Taskly Inc. All rights reserved.
          </p>

          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>

            <span className="text-sm text-zinc-600 font-body">
              All systems operational
            </span>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}