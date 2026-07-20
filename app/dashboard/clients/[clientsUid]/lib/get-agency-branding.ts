// app/dashboard/invoices/[invoicesUid]/lib/get-agency-branding.ts
//
// Reads the signed-in agency's branding fields directly from
// users/{agencyId} — the same doc lib/agency-mutations.ts writes to via
// updateAgencyBranding, and the same doc the Zustand profile is read
// from. Fetched fresh here rather than trusting the Profile type in the
// auth store, since Profile only declares uid/email/fullName/
// accountType/companyName?/teamSize? — it doesn't include address/
// phone/website/logoUrl, even though updateAgencyBranding does write
// those onto the same document. Reading directly avoids silently
// dropping branding fields the store's type doesn't know about.
//
// fallbackName covers an agency that's never visited Settings to set a
// companyName — falls back to their own account name rather than
// printing an empty "FROM" section on the invoice.

import { doc, getDoc } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type { AgencyBranding } from "../../../clients/[clientsUid]/types/agency";

export async function getAgencyBranding(
  agencyId: string,
): Promise<AgencyBranding> {
  const snap = await getDoc(doc(db, "users", agencyId));
  const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};

  return {
    name: (data.companyName as string) || data.fullName as string || "",
    logoUrl: data.logoUrl as string | undefined,
    address: data.address as string | undefined,
    email: data.email as string | undefined,
    phone: data.phone as string | undefined,
    website: data.website as string | undefined,
  };
}