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
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import { mapProjectDoc } from "../../clients/[clientsUid]/lib/firestore-mappers";
import type { ProjectDocument } from "../../clients/[clientsUid]/types/project";
import { billingRefFromAgencyClient } from "../../clients/[clientsUid]/lib/billing-details";
import type { AgencyClientDocument } from "../../clients/[clientsUid]/types/agency-client";

export async function getClientProjectProfile(
  projectUid: string
  ) { const projectSnap = await getDoc(doc(db, "projects", projectUid));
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
        return billingRefFromAgencyClient(
          clientSnap.id,
          clientSnap.data() as AgencyClientDocument
        );
      })()
    : { uid: projectDoc.clientId, name: "Unknown client" };

  return {
    project,
    client,
  };
}
