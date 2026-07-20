// app/dashboard/clients/[clientsUid]/lib/get-lifetime-revenue.ts
//
// The `revenue` field on AgencyClientDocument has no write-path anywhere
// in this app — nothing increments it when an invoice gets marked paid,
// so summing it was summing a number that's likely been 0 or stale since
// each client was created. This computes both total lifetime revenue and
// last year's revenue straight from paid invoices, same reasoning as
// computeFinancials on the client detail page.

import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import type { InvoiceDocument } from "../types/invoice";

export interface RevenueSummary {
  total: number;
  lastYear: number;
}

export async function getLifetimeRevenue(
  agencyId: string
): Promise<RevenueSummary> {
  const snap = await getDocs(
    query(
      collection(db, "invoices"),
      where("agencyId", "==", agencyId),
      where("status", "==", "paid")
    )
  );

  const now = new Date();
  const startOfLastYear = new Date(now.getFullYear() - 1, now.getMonth(), 1);
  const endOfLastYearWindow = new Date(
    now.getFullYear() - 1,
    now.getMonth() + 1,
    1
  );

  let total = 0;
  let lastYear = 0;

  snap.docs.forEach((d) => {
    const data = d.data() as InvoiceDocument;
    const amount = data.amount ?? 0;
    total += amount;

    const paidDate = data.paidDate?.toDate?.();
    if (
      paidDate &&
      paidDate >= startOfLastYear &&
      paidDate < endOfLastYearWindow
    ) {
      lastYear += amount;
    }
  });

  return { total, lastYear };
}
