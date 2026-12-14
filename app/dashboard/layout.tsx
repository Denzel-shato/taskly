"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Receipt,
  MessageSquare,
  FileText,
  Calendar,
  Settings,
  LucideIcon,
} from "lucide-react";
import { hasPermission, Permission } from "../lib/dashboard/rbac";
import { useAuthstore } from "../lib/store/authStore";

import { useEffect } from "react";
import {
  onAuthStateChanged,
  signOut,
  User as firebaseUser,
} from "firebase/auth";
import { auth, db } from "../lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import type { Profile } from "./page";
import { DashboardWorkspace } from "./DashboardWorkspace";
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
import { Loader2 } from "lucide-react";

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

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!authChecked) return;

    if (!user) {
    
      router.push("/auth/login");
      return;
    }

    if (!user.emailVerified) {
      // Unverified accounts don't get into the dashboard shell at all —
  
      router.push("/auth/verify-email");
    }
  }, [authChecked, user, router]);

  const currentProfile = profile?.uid === user?.uid ? profile : null;

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.push("/auth/login");
    } finally {
      setLoggingOut(false);
      setLogoutConfirmOpen(false);
    }
  }

  const visibleNavItems = navItems.filter((item) => {
    if (!item.permission) return true;
    return currentProfile && hasPermission(currentProfile.accountType, item.permission);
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

  return (
    <>
      <DashboardWorkspace profile={currentProfile} email={user.email ?? ""} photoURL={user.photoURL} pathname={pathname ?? "/dashboard"}
        navItems={visibleNavItems} onLogout={() => setLogoutConfirmOpen(true)}>
        {children}
      </DashboardWorkspace>
      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log out?</DialogTitle>
            <DialogDescription>You&apos;ll need to sign in again to access your dashboard.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogoutConfirmOpen(false)} disabled={loggingOut}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmLogout} disabled={loggingOut}>
              {loggingOut ? "Logging out…" : "Log out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
