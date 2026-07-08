// lib/get-client-profile.ts
//
// Replaces client-mock-data.ts. Reads the real agencyClients doc plus its
// projects/invoices/notes, and maps each into the shape components
// already expect (see firestore-mappers.ts).
//
// Activity and Files are NOT wired to real collections — no schema exists
// for either yet (see the note further down). They're still mock data.
// Delete client-mock-data.ts once this is confirmed working.

import {
  doc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import {
  mapAgencyClientDoc,
  mapProjectDoc,
  mapInvoiceDoc,
  mapNoteDoc,
} from "./firestore-mappers";
import { computeProjectProgress, computeFinancials } from "./derive";
import type { AgencyClientDocument } from "../types/agency-client";
import type { ProjectDocument } from "../types/project";
import type { InvoiceDocument } from "../types/invoice";
import type { NoteDocument } from "../types/note";
import type {
  ClientProfileData,
  ClientActivity,
  ClientFile,
} from "../types/client";

// TODO: no schema exists yet for activity or files. Once those
// collections are designed (same agencyId-scoped pattern as everything
// else), replace these two with real queries the same way projects/
// invoices/notes are below.
const MOCK_ACTIVITY: ClientActivity[] = [];
const MOCK_FILES: ClientFile[] = [];

export async function getClientProfile(
  clientUid: string
): Promise<ClientProfileData | null> {
  const clientSnap = await getDoc(doc(db, "agencyClients", clientUid));
  if (!clientSnap.exists()) {
    return null;
  }
  const client = mapAgencyClientDoc(
    clientSnap.id,
    clientSnap.data() as AgencyClientDocument
  );

  // Queried by clientId alone — that's sufficient for correctness since
  // agencyClients doc ids are unique regardless of agency. Multi-tenant
  // isolation should still be enforced via Firestore security rules, not
  // assumed here (I don't have your auth/session setup to scope by
  // agencyId as well).
  const [projectsSnap, invoicesSnap, notesSnap] = await Promise.all([
    getDocs(
      query(collection(db, "projects"), where("clientId", "==", clientUid))
    ),
    getDocs(
      query(collection(db, "invoices"), where("clientId", "==", clientUid))
    ),
    getDocs(
      query(
        collection(db, "notes"),
        where("clientId", "==", clientUid),
        orderBy("createdAt", "desc")
      )
    ),
  ]);

  const projects = projectsSnap.docs.map((d) =>
    mapProjectDoc(d.id, d.data() as ProjectDocument)
  );
  const invoices = invoicesSnap.docs.map((d) =>
    mapInvoiceDoc(d.id, d.data() as InvoiceDocument)
  );
  const notes = notesSnap.docs.map((d) =>
    mapNoteDoc(d.id, d.data() as NoteDocument)
  );

  return {
    client,
    projects,
    invoices,
    notes,
    activity: MOCK_ACTIVITY,
    files: MOCK_FILES,
    // Computed here too (not just in ClientProfileClient) so the very
    // first server-rendered paint already shows correct numbers, instead
    // of a flash of zeros before the client recomputes.
    projectProgress: computeProjectProgress(projects),
    financials: computeFinancials(invoices),
  };
}
