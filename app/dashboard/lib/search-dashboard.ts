// app/dashboard/lib/search-dashboard.ts
//
// Pure filtering over an already-fetched SearchIndex — no Firestore
// calls here. Case-insensitive substring match, capped per type so one
// category (usually invoices, since there tend to be the most) can't
// crowd out the others in the results dropdown.

import type { SearchIndex } from "./get-search-index";

export type SearchResultType = "client" | "project" | "invoice";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  href: string;
}

const MAX_PER_TYPE = 4;

export function searchDashboard(
  index: SearchIndex,
  rawQuery: string
): SearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const clientResults: SearchResult[] = index.clients
    .filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    )
    .slice(0, MAX_PER_TYPE)
    .map((c) => ({
      id: c.id,
      type: "client",
      title: c.name,
      subtitle: c.company || c.email,
      href: `/dashboard/clients/${c.id}`,
    }));

  const projectResults: SearchResult[] = index.projects
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q)
    )
    .slice(0, MAX_PER_TYPE)
    .map((p) => ({
      id: p.id,
      type: "project",
      title: p.name,
      subtitle: p.clientName,
      href: `/dashboard/projects/${p.id}`,
    }));

  const invoiceResults: SearchResult[] = index.invoices
    .filter(
      (inv) =>
        inv.number.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q)
    )
    .slice(0, MAX_PER_TYPE)
    .map((inv) => ({
      id: inv.id,
      type: "invoice",
      title: inv.number,
      subtitle: inv.clientName,
      href: `/dashboard/invoices/${inv.id}`,
    }));

  return [...clientResults, ...projectResults, ...invoiceResults];
}
