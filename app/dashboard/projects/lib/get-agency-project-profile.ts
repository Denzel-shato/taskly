// app/dashboard/projects/[projectsUid]/lib/get-project-profile.ts
//
// Fetches one project, a minimal reference to its parent client (for the
// header/breadcrumb), and everything scoped to this project specifically
// (invoices/notes filtered by projectId — not everything belonging to
// the parent client). Financials are computed from this project's own
// invoices only, via the same computeFinancials used on the client page.
//
// UPDATED: client ref now also carries email/phone/address, pulled from
// the same agencyClients doc as name/company. Needed so sendInvoiceNotification
// (called from ProjectDetailClient) has enough to print a correct billing
// header on the invoice PDF — previously this ref only had enough for a
// header/breadcrumb.

import {
  doc,
  getDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import {
  mapProjectDoc,
  mapInvoiceDoc,
  mapNoteDoc,
} from "../../clients/[clientsUid]/lib/firestore-mappers";
import { computeFinancials } from "../../clients/[clientsUid]/lib/derive";
import type {
  ProjectDocument,
  ProjectProfileData,
} from "../../clients/[clientsUid]/types/project";
import type { InvoiceDocument } from "../../clients/[clientsUid]/types/invoice";
import type { NoteDocument } from "../../clients/[clientsUid]/types/note";
import type { AgencyClientDocument } from "../../clients/[clientsUid]/types/agency-client";

export async function getProjectProfile(
  projectUid: string
): Promise<ProjectProfileData | null> {
  const projectSnap = await getDoc(doc(db, "projects", projectUid));
  if (!projectSnap.exists()) {
    return null;
  }
  const projectDoc = projectSnap.data() as ProjectDocument;
  const project = mapProjectDoc(projectSnap.id, projectDoc);

  const clientSnap = await getDoc(
    doc(db, "agencyClients", projectDoc.clientId)
  );
  const client = clientSnap.exists()
    ? (() => {
        const c = clientSnap.data() as AgencyClientDocument;
        return {
          uid: clientSnap.id,
          name: c.clientName,
          company: c.company || undefined,
          email: c.clientEmail || undefined,
          phone: c.phone || undefined,
          address: c.address || undefined,
        };
      })()
    : { uid: projectDoc.clientId, name: "Unknown client" };

  const [invoicesSnap, notesSnap] = await Promise.all([
    getDocs(
      query(collection(db, "invoices"), where("projectId", "==", projectUid))
    ),
    getDocs(
      query(
        collection(db, "notes"),
        where("projectId", "==", projectUid),
        orderBy("createdAt", "desc")
      )
    ),
  ]);

  const invoices = invoicesSnap.docs.map((d) =>
    mapInvoiceDoc(d.id, d.data() as InvoiceDocument)
  );
  const notes = notesSnap.docs.map((d) =>
    mapNoteDoc(d.id, d.data() as NoteDocument)
  );

  return {
    project,
    client,
    invoices,
    notes,
    financials: computeFinancials(invoices),
  };
}
