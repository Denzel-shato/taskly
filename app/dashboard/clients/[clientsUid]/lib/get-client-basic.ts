// lib/get-client-basic.ts
//
// The chat route only needs identity fields (name, avatar, agencyId) to
// render its header — pulling in getClientProfile's full bundle
// (projects/invoices/notes, three extra queries) would be wasted work
// every time someone opens a conversation. This is the same one read
// getClientProfile already does for the agencyClients doc, just without
// the joins.

import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import { mapAgencyClientDoc } from "./firestore-mappers";
import type { AgencyClientDocument } from "../types/agency-client";
import type { Client } from "../types/client";

export async function getClientBasicInfo(
  clientUid: string
): Promise<Client | null> {
  try {
    const snap = await getDoc(doc(db, "agencyClients", clientUid));
    if (!snap.exists()) {
      return null;
    }
    return mapAgencyClientDoc(snap.id, snap.data() as AgencyClientDocument);
  } catch (error) {
    // Surface the real Firestore error (permission-denied, etc.) instead
    // of letting it bubble up as an unhandled rejection the caller can't
    // distinguish from "client doesn't exist".
    console.error("getClientBasicInfo error:", error);
    throw error;
  }
}
