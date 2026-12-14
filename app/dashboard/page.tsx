"use client";
// app/dashboard/page.tsx
//
// Resolves the signed-in profile and loads the existing role-specific
// overview data. Presentation lives in AgencyDashboardView and
// ClientDashboardView; the Firebase data and permission paths stay here.

import { useEffect, useState } from "react";
import { onAuthStateChanged, User as firebaseUser } from "firebase/auth";
import { auth, db } from "../lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { useAuthstore } from "../lib/store/authStore";
import { getDashboardOverview, type DashboardOverview } from "./lib/get-dashboard-overview";
import { getClientDashboardOverview } from "./lib/get-client-dashboard-overview";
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
    // A client uid is not an agencyId. Resolve the linked
    // agencyClients relationship first, then load only that client's
    // overview. An unlinked account receives an empty overview rather
    // than fabricated workspace data.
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
      profile={profile as Profile | null}
      overview={overview}
      loading={overviewLoading}
    />
  );
}
