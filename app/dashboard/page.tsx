"use client";
// app/dashboard/page.tsx
//
// UPDATED AGAIN:
// - TaskCard/TeamCard commented out (not removed) — no real Task/
//   TeamMember schema exists yet; per your call, that's deferred until
//   the invitation system + proper SaaS pass. Easy to re-enable later,
//   left in place rather than deleted so the permission gates and mock
//   imports aren't lost.
// - CalendarCard now wired to the real getCalendarEvents() (projects +
//   invoices due dates, joined with client names).
//
// ASSUMPTION: CalendarCard's prop is `events: CalendarEvent[]` — I
// haven't seen CalendarCard.tsx itself, only the data-fetch file you
// just shared. If the real prop name differs, this is the one line to
// fix (`<CalendarCard events={...} />`).

import {
  Users,
  FolderKanban,
  Wallet,
  Receipt,
  MessageSquare,
} from "lucide-react";
import DashboardLayout from "./DashBoardLayout";
import HeroSection, { type HeroQuickStat } from "./HeroSection";
import StatsCard from "./StatsCard";
import RecentClients from "./RecentClients";
import ActivityTimeline from "./ActivityTimeLine";
// import TaskCard from "./TaskCard";
import CalendarCard from "./CalenderCard";
import RevenueCard from "./RevenueCard";
import ClientProjectsCard from "./ClientProjectsCard";
import AgencyContactCard from "./AgencyContactCard";
// import TeamCard from "./TeamCard";
import DocumentsCard from "./DocumentsCard";
import MessagesCard from "./MessagesCard";
import PaymentsCard from "./PaymentsCard";
// import { tasks, team } from "../lib/dashboard/mock-data";
import { hasPermission } from "../lib/dashboard/rbac";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User as firebaseUser } from "firebase/auth";
import { auth, db } from "../lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { useAuthstore } from "../lib/store/authStore";
import {
  getDashboardOverview,
  type DashboardOverview,
} from "./lib/get-dashboard-overview";
import { getClientDashboardOverview } from "./lib/get-client-dashboard-overview";
import {
  getCalendarEvents,
  type CalendarEvent,
} from "./calendar/lib/get-calendar-events";
import { getMyClientRelationships } from "./clients/[clientsUid]/lib/get-my-client-relationship";
import UpcomingDeadlinesCard from "./UpcomingDeadlinesCard";
import AgencyDashboardView from "./AgencyDashboardView";

const statIcons = [Users, FolderKanban, Wallet, Receipt];

// Minimal "quick glance" row for the hero section — reuses numbers
// already computed in getDashboardOverview() rather than recomputing
// anything. Deliberately just 3 values, distinct from (not duplicating)
// the full stat cards row below it.
function buildHeroQuickStats(overview: DashboardOverview): HeroQuickStat[] {
  const activeProjects =
    overview.statCards.find((s) => s.id === "s2")?.value ?? "0";
  const pendingInvoices =
    overview.statCards.find((s) => s.id === "s4")?.value ?? "0";
  const unreadMessages = overview.messages.filter((m) => m.unread).length;

  return [
    { icon: FolderKanban, label: "active projects", value: activeProjects },
    { icon: Receipt, label: "pending invoices", value: pendingInvoices },
    { icon: MessageSquare, label: "unread", value: String(unreadMessages) },
  ];
}

export type Profile = {
  uid: string;
  email: string;
  fullName: string;
  accountType: "agency" | "client";
  companyName?: string;
  teamSize?: string;
  logoUrl?: string;
};

export default function DashboardPage() {
  const [user, setUser] = useState<firebaseUser | null>(null);

  const profile = useAuthstore((state) => state.profile);
  const setProfile = useAuthstore((state) => state.setProfile);

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      await getDoc(doc(db, "users", user.uid)).then((docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data() as Profile);
        }
      });
    };
    fetchProfile();
  }, [user, setProfile]);

  useEffect(() => {
    // Branches by role rather than blocking clients outright. profile.uid
    // is NOT an agencyId for a client account — it's resolved via their
    // agencyClients relationship first (getMyClientRelationships), same
    // as the messages/projects routes. Both branches populate the same
    // `overview` shape, so nothing below this effect needs to know which
    // path ran — existing hasPermission() checks per card already
    // correctly hide what a client shouldn't see (view_revenue,
    // view_payments_card, view_clients, view_projects_card all absent
    // from client's entry in roles.ts).
    if (!profile?.uid) return;
    let cancelled = false;
    setOverviewLoading(true);

    const load =
      profile.accountType === "agency"
        ? getDashboardOverview(profile.uid)
        : getMyClientRelationships(profile.uid).then((relationships) => {
            const relationship = relationships[0];
            if (!relationship) {
              // Not connected to an agency yet — same empty shape as a
              // brand-new agency account with no data yet, not an error.
              return {
                recentClients: [],
                activity: [],
                messages: [],
                payments: [],
                documents: [],
                statCards: [],
                revenueData: [],
              };
            }
            return getClientDashboardOverview(
              relationship.relationshipUid,
              relationship.agencyId,
              relationship.clientName
            );
          });

    load
      .then((result) => {
        if (cancelled) return;
        setOverview(result);
        setOverviewLoading(false);
      })
      .catch((err) => {
        console.error("[DashboardPage] overview fetch failed:", err);
        if (cancelled) return;
        setOverviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, profile?.accountType]);

  useEffect(() => {
    if (!profile?.uid || profile.accountType !== "agency") return;
    let cancelled = false;

    getCalendarEvents(profile.uid)
      .then((events) => {
        if (cancelled) return;
        setCalendarEvents(events);
      })
      .catch((err) => {
        console.error("[DashboardPage] getCalendarEvents failed:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, profile?.accountType]);

  if (profile?.accountType === "agency") {
    return (
      <AgencyDashboardView
        profile={profile}
        overview={overview}
        loading={overviewLoading}
      />
    );
  }

  return (
    <DashboardLayout pageTitle="Dashboard" breadcrumb={["Home", "Dashboard"]}>
      {profile && (
        <HeroSection
          profile={profile}
          quickStats={overview ? buildHeroQuickStats(overview) : undefined}
        />
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {!overviewLoading &&
          overview?.statCards.map(
            (stat, i) =>
              profile &&
              hasPermission(profile?.accountType, "view_projects_card") && (
                <StatsCard
                  key={stat.id}
                  data={stat}
                  icon={statIcons[i]}
                  index={i}
                />
              )
          )}
      </div>

      {/* Main grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: larger column */}
        <div className="space-y-6 lg:col-span-2">
          {profile &&
            hasPermission(profile?.accountType, "view_clients") &&
            overview && <RecentClients clients={overview.recentClients} />}
          {profile &&
            hasPermission(profile?.accountType, "view_activity") &&
            overview && <ActivityTimeline items={overview.activity} />}
        </div>

        {/* Right: smaller column */}
        <div className="space-y-6">
          {/* {profile && hasPermission(profile?.accountType, "view_tasks") && (
            <TaskCard tasks={tasks} />
          )} */}
          {profile && hasPermission(profile?.accountType, "view_calendar") && (
            <CalendarCard events={calendarEvents} />
          )}
          {profile &&
            hasPermission(profile?.accountType, "view_revenue") &&
            overview && <RevenueCard data={overview.revenueData} />}
          {/* {profile && hasPermission(profile?.accountType, "view_team") && (
            <TeamCard members={team} />
          )} */}

          {/* Client-only — agency dashboard never renders these three */}
          {profile?.accountType === "client" && overview?.upcomingDeadlines && (
            <UpcomingDeadlinesCard deadlines={overview.upcomingDeadlines} />
          )}
          {profile?.accountType === "client" && overview?.agencyContact && (
            <AgencyContactCard agency={overview.agencyContact} />
          )}
          {profile?.accountType === "client" && overview?.myProjects && (
            <ClientProjectsCard projects={overview.myProjects} />
          )}
        </div>
      </div>

      {/* Bottom section */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {overview && <DocumentsCard documents={overview.documents} />}
        {overview && <MessagesCard messages={overview.messages} />}
        {profile &&
          hasPermission(profile?.accountType, "view_payments_card") &&
          overview && <PaymentsCard payments={overview.payments} />}
      </div>
    </DashboardLayout>
  );
}
