// lib/get-agency-branding.ts

import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import type { AgencyBranding } from "../types/agency";

interface UserDocument {
  accountType?: string;
  companyName?: string;
  fullName?: string;
  email?: string;
}

export async function getAgencyBranding(
  agencyId: string
): Promise<AgencyBranding> {
  const snap = await getDoc(doc(db, "users", agencyId));
  if (!snap.exists()) {
    return { name: "Taskly" };
  }
  const data = snap.data() as UserDocument;
  return {
    name: data.companyName || data.fullName || "Taskly",
  };
}
