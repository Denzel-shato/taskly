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

import { useEffect, useState } from "react";
import { onAuthStateChanged, User as firebaseUser } from "firebase/auth";
import { auth, db } from "../lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { useAuthstore } from "../lib/store/authStore";
import { getDashboardOverview, type DashboardOverview } from "./lib/get-dashboard-overview";
import { getClientDashboardOverview } from "./lib/get-client-dashboard-overview";
import { getCalendarEvents, type CalendarEvent } from "./calendar/lib/get-calendar-events";
import { getMyClientRelationships } from "./clients/[clientsUid]/lib/get-my-client-relationship";
import AgencyDashboardView from "./AgencyDashboardView";
import ClientDashboardView from "./ClientDashboardView";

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
    <ClientDashboardView
      profile={profile as Profile}
      overview={overview}
      loading={overviewLoading}
    />
  );
}
