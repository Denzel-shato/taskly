"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Receipt,
  MessageSquare,
  BarChart3,
  FileText,
  Calendar,
  CreditCard,
  Settings,
  LogOut,
  Layers,
  X,
  LucideIcon,
} from "lucide-react";
import { currentUser } from "../lib/dashboard/mock-data";
import { cn } from "../lib/dashboard/utils";
import { hasPermission, Permission } from "../lib/dashboard/rbac";
import { useAuthstore } from "../lib/store/authStore";
import { TasklyLogo } from "../Langing Page Folder/Navbar";

export const navItems: {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission;
}[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    label: "Clients",
    href: "/dashboard/clients",
    icon: Users,
    permission: "view_clients",
  },
  {
    label: "Projects",
    href: "/dashboard/projects",
    icon: FolderKanban,
    permission: "view_projects",
  },
  {
    label: "Invoices",
    href: "/dashboard/invoices",
    icon: Receipt,
    permission: "view_invoices",
  },
  {
    label: "Messages",
    href: "/dashboard/messages",
    icon: MessageSquare,
    permission: "send_messages",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
    permission: "view_analytics",
  },
  {
    label: "Documents",
    href: "/dashboard/documents",
    icon: FileText,
    permission: "view_documents",
  },
  {
    label: "Calendar",
    href: "/dashboard/calendar",
    icon: Calendar,
  },
  {
    label: "Payments",
    href: "/dashboard/payments",
    icon: CreditCard,
    permission: "view_payments",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const profile = useAuthstore((state) => state.profile);

  const visibleNavItems = navItems.filter((item) => {
    if (!item.permission) return true;
    return profile && hasPermission(profile?.accountType, item.permission);
  });

  const content = (
    <div className="flex h-full w-[280px] flex-col bg-background border-r border-border">
      {/* Ambient glow — decorative, stays as-is */}
      <div className="pointer-events-none absolute -top-24 -left-20 h-64 w-64 rounded-full bg-blue-600/10 blur-[90px]" />

      {/* Logo */}
      <div className="relative z-10 flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
          <TasklyLogo />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          Taskly
        </span>
        <button
          onClick={onClose}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {visibleNavItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-pill"
                      className="absolute inset-0 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-500/15 to-cyan-400/10"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-[18px] w-[18px] transition-colors duration-200",
                      isActive
                        ? "text-cyan-500"
                        : "text-muted-foreground group-hover:text-foreground",
                    )}
                    strokeWidth={1.9}
                  />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User card */}
      <div className="relative z-10 m-3 rounded-2xl border border-border bg-card p-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[12px] font-semibold text-white">
            {currentUser.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-foreground">
              {currentUser.name}
            </p>
            <p className="truncate text-[11.5px] text-muted-foreground">
              {currentUser.email}
            </p>
          </div>
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-danger"
            aria-label="Log out"
          >
            <LogOut className="h-[16px] w-[16px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="relative hidden lg:block">{content}</div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 350, damping: 35 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden"
            >
              {content}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
