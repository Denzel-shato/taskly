// app/dashboard/lib/get-my-client-relationship.ts
//
// Shared across every client-facing route (messages, projects, and
// whatever else needs "which agencyClients doc is mine" for a signed-in
// client account) — moved here from messages/lib/ once projects needed
// the same resolver, rather than let two copies of this query drift
// apart.
//
// Resolves which agencyClients doc(s) belong to a signed-in client
// account — i.e. where clientUserId === this uid. That field is only
// ever set by activatePendingRelationships() in
// app/dashboard/clients/services/AgencyClients.ts, so this queries
// against the same AgencyClientDocument shape that file uses
// (app/dashboard/clients/types/Agencyclient.ts) — the top-level types
// folder, not the [clientsUid]-level agency-client.ts used everywhere
// else in this codebase. Two parallel type files describe the same
// `agencyClients` collection; this one matters here because it's the
// one the real writer actually uses.

import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type { AgencyClientDocument } from "../../types/Agencyclient";

export interface MyClientRelationship {
  /** The agencyClients doc id. Doubles as "clientId" everywhere else in
   *  the app (projects, invoices, messages) — this is what gets passed
   *  as ChatView's clientId prop. */
  relationshipUid: string;
  agencyId: string;
  clientName: string;
  company?: string;
}

export async function getMyClientRelationships(
  uid: string
): Promise<MyClientRelationship[]> {
  const snap = await getDocs(
    query(collection(db, "agencyClients"), where("clientUserId", "==", uid))
  );

  return snap.docs.map((d) => {
    const data = d.data() as AgencyClientDocument;
    return {
      relationshipUid: d.id,
      agencyId: data.agencyId,
      clientName: data.clientName,
      company: data.company || undefined,
    };
  });
}
