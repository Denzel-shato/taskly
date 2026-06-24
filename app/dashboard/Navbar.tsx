"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
  Sun,
  Moon,
  Plus,
  Menu,
  ChevronRight,
  UserPlus,
  FolderPlus,
  FileText,
} from "lucide-react";
import { currentUser } from "../lib/dashboard/mock-data";
import { cn } from "../lib/dashboard/utils";

interface NavbarProps {
  pageTitle: string;
  breadcrumb: string[];
  onMenuClick: () => void;
}

export default function Navbar({ pageTitle, breadcrumb, onMenuClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (quickAddRef.current && !quickAddRef.current.contains(e.target as Node)) {
        setQuickAddOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const quickAddOptions = [
    { label: "New client", icon: UserPlus },
    { label: "New project", icon: FolderPlus },
    { label: "New invoice", icon: FileText },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex items-center gap-4 px-5 py-4 transition-all duration-300 lg:px-8",
        scrolled
          ? "border-b border-white/[0.07] bg-[#06070d]/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <button
        onClick={onMenuClick}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-white/5 hover:text-white lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Title + breadcrumb */}
      <div className="min-w-0 flex-1">
        <div className="hidden items-center gap-1.5 text-[12px] text-gray-500 sm:flex">
          {breadcrumb.map((crumb, i) => (
            <span key={crumb} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              <span className={i === breadcrumb.length - 1 ? "text-gray-300" : ""}>
                {crumb}
              </span>
            </span>
          ))}
        </div>
        <h1 className="truncate text-[15px] font-semibold text-white sm:text-[16px]">
          {pageTitle}
        </h1>
      </div>

      {/* Search */}
      <div className="hidden min-w-[220px] max-w-xs flex-1 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-gray-500 transition-colors focus-within:border-blue-400/30 focus-within:bg-white/[0.05] md:flex">
        <Search className="h-[15px] w-[15px] shrink-0" />
        <input
          type="text"
          placeholder="Search clients, projects..."
          className="w-full bg-transparent text-[13px] text-gray-200 placeholder:text-gray-500 focus:outline-none"
        />
        <kbd className="hidden shrink-0 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-gray-500 lg:block">
          ⌘K
        </kbd>
      </div>

      {/* Right actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          onClick={() => setIsDark((d) => !d)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
          aria-label="Toggle theme"
        >
          {isDark ? <Moon className="h-[17px] w-[17px]" /> : <Sun className="h-[17px] w-[17px]" />}
        </button>

        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
          aria-label="Notifications"
        >
          <Bell className="h-[17px] w-[17px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400 ring-2 ring-[#06070d]" />
        </button>

        {/* Quick add */}
        <div ref={quickAddRef} className="relative">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setQuickAddOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-3 py-2 text-[13px] font-medium text-white shadow-md shadow-blue-500/20"
          >
            <Plus className="h-[15px] w-[15px]" />
            <span className="hidden sm:inline">Quick add</span>
          </motion.button>

          <AnimatePresence>
            {quickAddOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-[calc(100%+8px)] w-52 rounded-xl border border-white/10 bg-[#0a0c14] p-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl"
              >
                {quickAddOptions.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setQuickAddOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <opt.icon className="h-[15px] w-[15px] text-gray-500" />
                    {opt.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setProfileOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[12px] font-semibold text-white ring-2 ring-transparent transition-all hover:ring-white/10"
          >
            {currentUser.initials}
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-[calc(100%+8px)] w-56 rounded-xl border border-white/10 bg-[#0a0c14] p-3 shadow-2xl shadow-black/50 backdrop-blur-xl"
              >
                <p className="truncate text-[13px] font-medium text-white">
                  {currentUser.name}
                </p>
                <p className="truncate text-[12px] text-gray-500">{currentUser.email}</p>
                <div className="my-2 h-px bg-white/10" />
                <button className="w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-gray-300 hover:bg-white/5 hover:text-white">
                  Account settings
                </button>
                <button className="w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-rose-400 hover:bg-rose-500/10">
                  Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
