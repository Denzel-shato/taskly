"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Dashboard", href: "#dashboard" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
];

/* Premium SVG Logo */
 export function TasklyLogo() {
  return (
    <div className="relative w-10 h-10 rounded-2xl overflow-hidden flex-shrink-0">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient
            id="tasklyGradientNav"
            x1="0"
            y1="0"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            {/* Clean blue gradient */}
            <stop stopColor="#38BDF8" />
            <stop offset="0.55" stopColor="#2563EB" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        <rect
          width="48"
          height="48"
          rx="14"
          fill="url(#tasklyGradientNav)"
        />

        <path
          d="M14 15H34V20H27V34H21V20H14V15Z"
          fill="#07111F"
        />

        <path
          d="M27 20L34 27V34H27V20Z"
          fill="#FFFFFF"
          opacity="0.08"
        />
      </svg>
    </div>
  );
}
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-50 border-b border-white/[0.05] backdrop-blur-xl"
      >
        <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group"
            aria-label="Taskly home"
          >
            <TasklyLogo />

            <span className="font-display font-bold text-xl tracking-tight ">
              Taskly
            </span>
          </Link>

          {/* Desktop Nav */}
          <ul
            className="hidden md:flex items-center gap-1"
            role="list"
          >
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="px-4 py-2 text-sm text-zinc-500 hover:text-white rounded-xl hover:bg-white/[0.04] transition-all duration-300 font-body"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#07070b] bg-cyan-400 hover:bg-cyan-300 rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/20 font-body"
            >
              Login
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden w-10 h-10 rounded-xl border border-white/[0.06] bg-white/[0.03] flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-all duration-300"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </nav>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="md:hidden border-b border-white/[0.06] bg-[#0b0b11]/98 backdrop-blur-2xl"
          >
            <div className="max-w-7xl mx-auto px-5 pb-6">
              <ul className="flex flex-col gap-1 pt-4" role="list">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center px-4 py-3 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all duration-300 font-body"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Actions */}
              <div className="flex flex-col gap-3 pt-5 mt-5 border-t border-white/[0.06]">
                <Link
                  href="/login"
                  className="px-4 py-3 rounded-xl text-sm text-center font-medium text-zinc-300 border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.05] hover:text-white transition-all duration-300 font-body"
                >
                  Log in
                </Link>

                <Link
                  href="/auth/signup"
                  className="px-4 py-3 rounded-xl text-sm text-center font-semibold text-[#07070b] bg-cyan-400 hover:bg-cyan-300 transition-all duration-300 shadow-lg shadow-cyan-500/20 font-body"
                >
                  Get started free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}