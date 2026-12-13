// app/dashboard/invoices/[invoicesUid]/lib/get-invoice-profile.ts
//
// Fetches one invoice, a minimal reference to its client (for the
// header/breadcrumb), and a minimal reference to its project when the
// invoice bills a specific project rather than the client generally.
//
// Client-side fetch for the same reason as get-project-profile.ts: a
// Server Component can't carry the browser's Firebase Auth session.

import { doc, getDoc } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import { mapInvoiceDoc } from "../../../clients/[clientsUid]/lib/firestore-mappers";
import type {
  InvoiceDocument,
  InvoiceProfileData,
  InvoiceClientRef,
  InvoiceProjectRef,
} from "../../../clients/[clientsUid]/types/invoice";
import { billingRefFromAgencyClient } from "../../../clients/[clientsUid]/lib/billing-details";
import type { AgencyClientDocument } from "../../../clients/[clientsUid]/types/agency-client";
import type { ProjectDocument } from "../../../clients/[clientsUid]/types/project";

export async function getInvoiceProfile(
  invoiceUid: string
): Promise<InvoiceProfileData | null> {
  const invoiceSnap = await getDoc(doc(db, "invoices", invoiceUid));
  if (!invoiceSnap.exists()) return null;

  const invoiceDoc = invoiceSnap.data() as InvoiceDocument;
  const invoice = mapInvoiceDoc(invoiceSnap.id, invoiceDoc);

  const clientSnap = await getDoc(
    doc(db, "agencyClients", invoiceDoc.clientId)
  );
  const client: InvoiceClientRef = clientSnap.exists()
    ? (() => {
        return billingRefFromAgencyClient(
          clientSnap.id,
          clientSnap.data() as AgencyClientDocument
        );
      })()
    : { uid: invoiceDoc.clientId, name: "Unknown client" };

  let project: InvoiceProjectRef | undefined;
  if (invoiceDoc.projectId) {
    const projectSnap = await getDoc(doc(db, "projects", invoiceDoc.projectId));
    if (projectSnap.exists()) {
      const p = projectSnap.data() as ProjectDocument;
      project = { uid: projectSnap.id, name: p.name };
    }
  }

  return { invoice, client, project };
}
