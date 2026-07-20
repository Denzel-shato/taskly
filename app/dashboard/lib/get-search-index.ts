// app/dashboard/lib/get-search-index.ts
//
// Fetches a bounded, searchable snapshot of clients/projects/invoices for
// the agency, once. No full-text search index (Algolia etc.) exists
// anywhere in this stack, and Firestore has no native full-text search —
// the same reasoning as every list page in this app: fetch a bounded
// dataset, filter/derive in-memory. Honest at portfolio scale (dozens to
// hundreds of records); would need a real search service if this ever
// needs to handle a large multi-tenant dataset.
//
// Separate from get-dashboard-overview.ts on purpose — Navbar renders on
// every dashboard route, not just the home page, so it can't depend on
// that home-page-specific fetch.

import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import { getAgencyClients } from "../clients/services/AgencyClients";
import {
  mapProjectDoc,
  mapInvoiceDoc,
} from "../clients/[clientsUid]/lib/firestore-mappers";
import type { ProjectDocument } from "../clients/[clientsUid]/types/project";
import type { InvoiceDocument } from "../clients/[clientsUid]/types/invoice";

export interface SearchIndex {
  clients: Array<{ id: string; name: string; company: string; email: string }>;
  projects: Array<{
    id: string;
    name: string;
    clientUid: string;
    clientName: string;
  }>;
  invoices: Array<{
    id: string;
    number: string;
    clientUid: string;
    clientName: string;
  }>;
}

export async function getSearchIndex(agencyId: string): Promise<SearchIndex> {
  const [dashboardClients, projectsSnap, invoicesSnap] = await Promise.all([
    getAgencyClients(agencyId),
    getDocs(
      query(collection(db, "projects"), where("agencyId", "==", agencyId))
    ),
    getDocs(
      query(collection(db, "invoices"), where("agencyId", "==", agencyId))
    ),
  ]);

  const clientNameByUid = new Map(dashboardClients.map((c) => [c.id, c.name]));

  const projects = projectsSnap.docs.map((d) => {
    const project = mapProjectDoc(d.id, d.data() as ProjectDocument);
    return {
      id: project.uid,
      name: project.name,
      clientUid: project.clientUid,
      clientName: clientNameByUid.get(project.clientUid) ?? "Unknown client",
    };
  });

  const invoices = invoicesSnap.docs.map((d) => {
    const invoice = mapInvoiceDoc(d.id, d.data() as InvoiceDocument);
    return {
      id: invoice.uid,
      number: invoice.number,
      clientUid: invoice.clientUid,
      clientName: clientNameByUid.get(invoice.clientUid) ?? "Unknown client",
    };
  });

  return {
    clients: dashboardClients.map((c) => ({
      id: c.id,
      name: c.name,
      company: c.company,
      email: c.email,
    })),
    projects,
    invoices,
  };
}
