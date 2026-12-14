"use client";

// app/dashboard/Navbar.tsx
//
// UPDATED AGAIN: search is now real.
// - Fetches a lightweight SearchIndex once per signed-in agency session
//   (get-search-index.ts), then filters it in-memory as you type
//   (search-dashboard.ts) — no Firestore call per keystroke.
// - Results dropdown groups by type (Clients/Projects/Invoices), each
//   linking to its real detail page.
// - Cmd/Ctrl+K focuses the input, matching the kbd hint that was already
//   in the UI but previously decorative.
// - Escape closes the dropdown and blurs the input.
//
// Client accounts don't get a populated index yet (the fetch is
// agency-gated below) — a client's search scope would need different
// logic (their own project/invoice only), not built in this pass. The
// input still renders for a client, it just never returns results.
//
// Everything from the previous pass (real profile, working log out,
// working settings/quick-add links) is unchanged.

import { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Plus,
  ChevronRight,
  UserPlus,
  FolderPlus,
  FileText,
  Users,
  FolderKanban,
  Receipt,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase/client";
import { useAuthstore } from "../lib/store/authStore";
import { initials as computeInitials } from "./lib/dashboard-adapters";
import { getSearchIndex, type SearchIndex } from "./lib/get-search-index";
import { searchDashboard, type SearchResult } from "./lib/search-dashboard";
import { cn } from "../lib/dashboard/utils";

interface NavbarProps {
  pageTitle: string;
  breadcrumb: string[];
}

const RESULT_ICON: Record<SearchResult["type"], typeof Users> = {
  client: Users,
  project: FolderKanban,
  invoice: Receipt,
};

const RESULT_TYPE_LABEL: Record<SearchResult["type"], string> = {
  client: "Clients",
  project: "Projects",
  invoice: "Invoices",
};

export default function Navbar({ pageTitle, breadcrumb }: NavbarProps) {
  const router = useRouter();
  const profile = useAuthstore((state) => state.profile);

  const [scrolled, setScrolled] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const [searchIndex, setSearchIndex] = useState<SearchIndex | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Fetch the search index once per agency session — not on every
  // keystroke, not on every route change.
  useEffect(() => {
    if (!profile?.uid || profile.accountType !== "agency") return;
    let cancelled = false;

    getSearchIndex(profile.uid)
      .then((index) => {
        if (cancelled) return;
        setSearchIndex(index);
      })
      .catch((err) => {
        console.error("[Navbar] getSearchIndex failed:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, profile?.accountType]);

  // Cmd/Ctrl+K focuses the search input, matching the kbd hint already
  // shown in the UI.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        searchInputRef.current?.blur();
        setSearchFocused(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchResults = useMemo(
    () => (searchIndex ? searchDashboard(searchIndex, searchQuery) : []),
    [searchIndex, searchQuery]
  );
  const showResultsDropdown = searchFocused && searchQuery.trim().length > 0;

  function handleResultClick() {
    setSearchQuery("");
    setSearchFocused(false);
  }

  async function handleLogOut() {
    setProfileOpen(false);
    try {
      await signOut(auth);
      // ASSUMPTION: "/login" is your sign-in route — not confirmed, only
      // inferred from convention. If your real route differs, this is
      // the one line to change.
      router.push("/login");
    } catch (err) {
      console.error("[Navbar] signOut failed:", err);
    }
  }

  const quickAddOptions = [
    { label: "New client", icon: UserPlus, href: "/dashboard/clients" },
    { label: "New project", icon: FolderPlus, href: "/dashboard/projects" },
    { label: "New invoice", icon: FileText, href: "/dashboard/invoices" },
  ];

  const displayName = profile?.fullName || "User";
  const displayInitials = profile ? computeInitials(profile.fullName) : "";

  // Group flat results by type, in a fixed order, skipping empty groups.
  const groupedResults = (["client", "project", "invoice"] as const)
    .map((type) => ({ type, items: searchResults.filter((r) => r.type === type) }))
    .filter((group) => group.items.length > 0);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex items-center gap-4 px-5 py-4 transition-all duration-300 lg:px-8",
        scrolled
          ? "border-b border-border bg-background/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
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
      <div ref={searchRef} className="relative hidden min-w-[220px] max-w-xs flex-1 md:block">
        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2 text-muted-foreground transition-colors focus-within:border-blue-500/30 focus-within:bg-muted">
          <Search className="h-[15px] w-[15px] shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            placeholder="Search clients, projects..."
            className="w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground lg:block">
            ⌘K
          </kbd>
        </div>

        <AnimatePresence>
          {showResultsDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-[calc(100%+8px)] w-[320px] rounded-xl border border-border bg-card p-1.5 shadow-2xl shadow-black/20 backdrop-blur-xl"
            >
              {groupedResults.length === 0 ? (
                <p className="px-3 py-3 text-[13px] text-muted-foreground">
                  No results for &quot;{searchQuery}&quot;
                </p>
              ) : (
                groupedResults.map((group) => (
                  <div key={group.type} className="mb-1 last:mb-0">
                    <p className="px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                      {RESULT_TYPE_LABEL[group.type]}
                    </p>
                    {group.items.map((result) => {
                      const Icon = RESULT_ICON[result.type];
                      return (
                        <Link
                          key={result.id}
                          href={result.href}
                          onClick={handleResultClick}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-muted"
                        >
                          <Icon className="h-[15px] w-[15px] shrink-0 text-muted-foreground" />
                          <span className="min-w-0 flex-1 truncate">{result.title}</span>
                          <span className="shrink-0 truncate text-[11px] text-muted-foreground">
                            {result.subtitle}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right actions */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Notifications — cosmetic only, no notifications feature exists yet (planned via Cloud Function) */}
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
                  <Link
                    key={opt.label}
                    href={opt.href}
                    onClick={() => setQuickAddOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-muted"
                  >
                    <opt.icon className="h-[15px] w-[15px] text-muted-foreground" />
                    {opt.label}
                  </Link>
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
            {displayInitials}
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
                  {displayName}
                </p>
                <p className="truncate text-[12px] text-muted-foreground">
                  {profile?.email ?? ""}
                </p>
                <div className="my-2 h-px bg-border" />
                <Link
                  href="/dashboard/settings"
                  onClick={() => setProfileOpen(false)}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-foreground hover:bg-muted"
                >
                  Account settings
                </Link>
                <button
                  onClick={handleLogOut}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-danger hover:bg-danger/10"
                >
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