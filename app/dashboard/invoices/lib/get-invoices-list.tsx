// app/dashboard/invoices/lib/get-invoices-list.ts
//
// Fetches every invoice across the agency, with each row's client name
// (and project name, when the invoice bills a specific project)
// denormalized in via batched reads of the distinct clientIds/projectIds
// involved — not a lookup per invoice row. Mirrors get-projects-list.ts's
// pattern exactly, including the batching approach.
//
// agencyId === the signed-in user's uid, same convention as
// get-projects-list.ts. Client-side fetch for the same reason: a Server
// Component can't carry the browser's Firebase Auth session.

import {
  collection,
  query,
  where,
  getDocs,
  documentId,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type {
  InvoiceDocument,
  InvoiceListItem,
} from "../../clients/[clientsUid]/types/invoice";
import { mapInvoiceDoc } from "../../clients/[clientsUid]/lib/firestore-mappers";

async function batchFetchField(
  collectionName: string,
  ids: string[],
  field: string
): Promise<Map<string, string>> {
  const valueById = new Map<string, string>();
  // Firestore's `in` operator caps at 30 values per query — chunk if an
  // agency ever has more than 30 distinct clients/projects billed at once.
  for (let i = 0; i < ids.length; i += 30) {
    const chunk = ids.slice(i, i + 30);
    const snap = await getDocs(
      query(collection(db, collectionName), where(documentId(), "in", chunk))
    );
    snap.docs.forEach((d) => {
      const data = d.data() as Record<string, unknown>;
      valueById.set(d.id, String(data[field] ?? ""));
    });
  }
  return valueById;
}

export async function getInvoicesList(
  agencyId: string
): Promise<InvoiceListItem[]> {
  const invoicesSnap = await getDocs(
    query(collection(db, "invoices"), where("agencyId", "==", agencyId))
  );

  const invoices = invoicesSnap.docs.map((d) =>
    mapInvoiceDoc(d.id, d.data() as InvoiceDocument)
  );
  if (invoices.length === 0) return [];

  const clientUids = Array.from(new Set(invoices.map((inv) => inv.clientUid)));
  const projectUids = Array.from(
    new Set(
      invoices
        .map((inv) => inv.projectUid)
        .filter((id): id is string => Boolean(id))
    )
  );

  const [clientNameByUid, projectNameByUid] = await Promise.all([
    batchFetchField("agencyClients", clientUids, "clientName"),
    projectUids.length > 0
      ? batchFetchField("projects", projectUids, "name")
      : Promise.resolve(new Map<string, string>()),
  ]);

  return invoices.map((inv) => ({
    uid: inv.uid,
    clientUid: inv.clientUid,
    clientName: clientNameByUid.get(inv.clientUid) ?? "Unknown client",
    projectUid: inv.projectUid,
    projectName: inv.projectUid
      ? projectNameByUid.get(inv.projectUid)
      : undefined,
    number: inv.number,
    amount: inv.amount,
    currency: inv.currency,
    status: inv.status,
    dueDate: inv.dueDate,
    issuedDate: inv.issuedDate,
    paidDate: inv.paidDate,
  }));
}
