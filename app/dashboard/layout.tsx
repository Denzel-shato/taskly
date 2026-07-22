"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Menu,
  X,
  LucideIcon,
} from "lucide-react";
import { cn } from "../lib/dashboard/utils";
import { hasPermission, Permission } from "../lib/dashboard/rbac";
import { useAuthstore } from "../lib/store/authStore";
import { TasklyLogo } from "../Langing Page Folder/Navbar";

import { useEffect } from "react";
import {
  onAuthStateChanged,
  signOut,
  User as firebaseUser,
} from "firebase/auth";
import { auth, db } from "../lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { Profile } from "./page";
import { activatePendingRelationships } from "./clients/services/AgencyClients";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./clients/[clientsUid]/components/ui/Dialog";
import { Button } from "./clients/[clientsUid]/components/ui/Button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "./clients/[clientsUid]/components/ui/Avatar";
import { Loader2 } from "lucide-react";

// Kept local rather than importing from the clients route's lib/format —
// this layout sits above every route, so a one-line helper here is
// cleaner than reaching down into one specific child route for it.
function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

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
  // {
  //   label: "Analytics",
  //   href: "/dashboard/analytics",
  //   icon: BarChart3,
  //   permission: "view_analytics",
  // },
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
    permission: "view_calendar",
  },
  // {
  //   label: "Payments",
  //   href: "/dashboard/payments",
  //   icon: CreditCard,
  //   permission: "view_payments",
  // },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardRouteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<firebaseUser | null>(null);
  // Separate from `user` — onAuthStateChanged fires with `null` briefly
  // even for a signed-in person while it checks the persisted session.
  // Redirecting on that first null would incorrectly boot legitimate
  // users. Only redirect once the check has actually completed.
  const [authChecked, setAuthChecked] = useState(false);

  const profile = useAuthstore((state) => state.profile);
  const setProfile = useAuthstore((state) => state.setProfile);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser) {
        // Reload before trusting emailVerified — the cached user object
        // can be stale if verification just happened (e.g. the person
        // clicked the email link in another tab a moment ago).
        try {
          await nextUser.reload();
        } catch {
          // Offline or transient failure — fall back to whatever's cached
          // rather than blocking the auth check entirely.
        }
      }

      setUser(nextUser);
      setAuthChecked(true);
      console.log(nextUser);

      if (nextUser) {
        // Fire-and-forget: activates any pending relationships tied to this email.
        // Safe to call on every auth state change (login, signup, or app init) —
        // it's a no-op if nothing is pending.
        activatePendingRelationships({
          uid: nextUser.uid,
          email: nextUser.email,
        });
      }
    });
    return () => unsubscribe();
  }, []);
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      await getDoc(doc(db, "users", user.uid)).then((docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data() as Profile);
          console.log("Document data:", docSnap.data());
        } else {
          console.log("No such document!");
        }
      });
    };
    fetchProfile();
  }, [user, setProfile]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!authChecked) return;

    if (!user) {
      // ASSUMPTION: adjust this path if your sign-in route lives
      // somewhere other than "/auth/login".
      router.push("/auth/login");
      return;
    }

    if (!user.emailVerified) {
      // Unverified accounts don't get into the dashboard shell at all —
      // adjust this path if your verify-email route lives elsewhere.
      router.push("/auth/verify-email");
    }
  }, [authChecked, user, router]);

  const displayName = profile?.fullName || user?.email || "Account";
  const displayEmail = user?.email ?? "";

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth);
      // ASSUMPTION: adjust this path if your sign-in route lives
      // somewhere other than "/login".
      router.push("/auth/login");
    } finally {
      setLoggingOut(false);
      setLogoutConfirmOpen(false);
    }
  }

  const visibleNavItems = navItems.filter((item) => {
    if (!item.permission) return true;
    return profile && hasPermission(profile?.accountType, item.permission);
  });

  // Covers three cases with one guard: the auth check hasn't resolved yet,
  // it resolved with no user (redirect to login is in flight), or it
  // resolved with an unverified user (redirect to verify-email is in
  // flight). In every case, the dashboard shell — sidebar, nav, page
  // content — must not render even momentarily.
  if (!authChecked || !user || !user.emailVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2
          className="h-6 w-6 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full w-[280px] flex-col bg-background border-r border-border">
      <div className="pointer-events-none absolute -top-24 -left-20 h-64 w-64 rounded-full bg-blue-600/10 blur-[90px]" />

      <div className="relative z-10 flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
          <TasklyLogo />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          Taskly
        </span>
        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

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
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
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
                        : "text-muted-foreground group-hover:text-foreground"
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

      <div className="relative z-10 m-3 rounded-2xl border border-border bg-card p-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarImage src={profile?.logoUrl} alt={displayName} />
            <AvatarFallback className="text-[12px]">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-foreground">
              {displayName}
            </p>
            <p className="truncate text-[11.5px] text-muted-foreground">
              {displayEmail}
            </p>
          </div>
          <button
            onClick={() => setLogoutConfirmOpen(true)}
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
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="relative z-10 flex">
        {/* Desktop sidebar */}
        <div className="relative hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0">
          {sidebarContent}
        </div>
        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              />
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 350, damping: 35 }}
                className="fixed inset-y-0 left-0 z-50 lg:hidden"
              >
                {sidebarContent}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className="flex min-h-screen flex-1 flex-col">
          {/* Mobile menu trigger — only visible control left to open the drawer */}
          <button
            onClick={() => setMobileOpen(true)}
            className="m-4 flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <main className="flex-1 px-5 py-6  lg:px-8 lg:py-4">{children}</main>
        </div>
      </div>

      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log out?</DialogTitle>
            <DialogDescription>
              You&apos;ll need to sign in again to access your dashboard.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setLogoutConfirmOpen(false)}
              disabled={loggingOut}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out…" : "Log out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
