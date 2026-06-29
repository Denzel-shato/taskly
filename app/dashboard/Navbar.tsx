"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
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
          ? "border-b border-border bg-background/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <button
        onClick={onMenuClick}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Title + breadcrumb */}
      <div className="min-w-0 flex-1">
        <div className="hidden items-center gap-1.5 text-[12px] text-muted-foreground sm:flex">
          {breadcrumb.map((crumb, i) => (
            <span key={crumb} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              <span className={i === breadcrumb.length - 1 ? "text-foreground" : ""}>
                {crumb}
              </span>
            </span>
          ))}
        </div>
        <h1 className="truncate text-[15px] font-semibold text-foreground sm:text-[16px]">
          {pageTitle}
        </h1>
      </div>

      {/* Search */}
      <div className="hidden min-w-[220px] max-w-xs flex-1 items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2 text-muted-foreground transition-colors focus-within:border-blue-500/30 focus-within:bg-muted md:flex">
        <Search className="h-[15px] w-[15px] shrink-0" />
        <input
          type="text"
          placeholder="Search clients, projects..."
          className="w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <kbd className="hidden shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground lg:block">
          ⌘K
        </kbd>
      </div>

      {/* Right actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-[17px] w-[17px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-500 ring-2 ring-background" />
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
                className="absolute right-0 top-[calc(100%+8px)] w-52 rounded-xl border border-border bg-card p-1.5 shadow-2xl shadow-black/20 backdrop-blur-xl"
              >
                {quickAddOptions.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setQuickAddOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-muted"
                  >
                    <opt.icon className="h-[15px] w-[15px] text-muted-foreground" />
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
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[12px] font-semibold text-white ring-2 ring-transparent transition-all hover:ring-border"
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
                className="absolute right-0 top-[calc(100%+8px)] w-56 rounded-xl border border-border bg-card p-3 shadow-2xl shadow-black/20 backdrop-blur-xl"
              >
                <p className="truncate text-[13px] font-medium text-foreground">
                  {currentUser.name}
                </p>
                <p className="truncate text-[12px] text-muted-foreground">{currentUser.email}</p>
                <div className="my-2 h-px bg-border" />
                <button className="w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-foreground hover:bg-muted">
                  Account settings
                </button>
                <button className="w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-danger hover:bg-danger/10">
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