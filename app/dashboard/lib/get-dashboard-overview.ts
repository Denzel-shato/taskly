// app/dashboard/lib/get-dashboard-overview.ts
//
// One fetch per collection (agencyClients, projects, invoices,
// conversations, recent files), then every card below is derived from
// that shared data rather than re-querying per card. Notes are
// deliberately NOT included in the activity feed here: ClientNote has no
// agencyId field (only clientId), so an agency-wide feed would need a
// fan-out query across every client's notes — a real cost worth a
// deliberate decision, not something to add silently. Project/invoice
// activity (which do carry agencyId) is included; comment activity is
// omitted from the dashboard-wide feed until that's worth the extra reads.
//
// Historical accuracy note on stat card trends/sparklines: client counts
// and revenue are reconstructed from real, immutable timestamps
// (createdAt, paidDate) — genuinely accurate historical series. Active
// project count and pending invoice count are NOT reconstructable the
// same way, since ProjectDocument/InvoiceDocument don't track status
// history — only the CURRENT status is knowable, not what it was a month
// ago. Those two sparklines use a labeled proxy (projects created per
// month; invoices due per month) rather than a fabricated "active as of
// that date" figure — see the comments on each function below.

import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import { getAgencyClients } from "../clients/services/AgencyClients";
import {
  mapProjectDoc,
  mapInvoiceDoc,
} from "../clients/[clientsUid]/lib/firestore-mappers";
import { deriveClientActivity } from "../clients/[clientsUid]/lib/derive-activity";
import { getConversationsList } from "../messages/lib/get-conversations-list";
import { getRecentAgencyFiles } from "./get-recent-agency-files";
import {
  adaptServiceClientToDashboardClient,
  adaptActivityItem,
  adaptConversationToMessageItem,
  adaptInvoiceToPaymentItem,
  adaptFileToDocumentItem,
  getLastNMonthBuckets,
} from "./dashboard-adapters";
import type { ProjectDocument } from "../clients/[clientsUid]/types/project";
import type { InvoiceDocument } from "../clients/[clientsUid]/types/invoice";
import type {
  ClientProject,
  Invoice,
} from "../clients/[clientsUid]/types/client";
import type {
  Client as DashboardClient,
  ActivityItem,
  MessageItem,
  PaymentItem,
  DocumentItem,
  StatCardData,
  RevenuePoint,
} from "../types/dashboard";

const MONTHS_OF_TREND = 6;
const RECENT_CLIENTS_LIMIT = 5;
const ACTIVITY_LIMIT = 8;
const MESSAGES_LIMIT = 5;
const PAYMENTS_LIMIT = 5;

export interface UpcomingDeadline {
  id: string;
  title: string;
  date: Date;
  href: string;
  isOverdue: boolean;
}

export interface AgencyContact {
  name: string;
  logoUrl?: string;
  email?: string;
  phone?: string;
  website?: string;
}

export interface DashboardOverview {
  recentClients: DashboardClient[];
  activity: ActivityItem[];
  messages: MessageItem[];
  payments: PaymentItem[];
  documents: DocumentItem[];
  statCards: StatCardData[];
  revenueData: RevenuePoint[];
  // Client-only — left undefined on the agency path, since these cards
  // only ever render for accountType === "client".
  myProjects?: ProjectListItemForCard[];
  upcomingDeadlines?: UpcomingDeadline[];
  agencyContact?: AgencyContact;
}

export interface ProjectListItemForCard {
  uid: string;
  name: string;
  status: ClientProject["status"];
  priority: ClientProject["priority"];
  progress: number;
  dueDate?: Date;
}

function formatChange(
  current: number,
  previous: number
): { change: string; trend: "up" | "down" } {
  if (previous === 0) {
    return current > 0
      ? { change: "New", trend: "up" }
      : { change: "0%", trend: "up" };
  }
  const pct = ((current - previous) / previous) * 100;
  const sign = pct >= 0 ? "+" : "";
  return {
    change: `${sign}${pct.toFixed(1)}%`,
    trend: pct >= 0 ? "up" : "down",
  };
}

export async function getDashboardOverview(
  agencyId: string
): Promise<DashboardOverview> {
  const [
    dashboardClients,
    projectsSnap,
    invoicesSnap,
    conversations,
    recentFiles,
  ] = await Promise.all([
    getAgencyClients(agencyId),
    getDocs(
      query(collection(db, "projects"), where("agencyId", "==", agencyId))
    ),
    getDocs(
      query(collection(db, "invoices"), where("agencyId", "==", agencyId))
    ),
    getConversationsList(agencyId),
    getRecentAgencyFiles(agencyId),
  ]);

  const projects: ClientProject[] = projectsSnap.docs.map((d) =>
    mapProjectDoc(d.id, d.data() as ProjectDocument)
  );
  const invoices: Invoice[] = invoicesSnap.docs.map((d) =>
    mapInvoiceDoc(d.id, d.data() as InvoiceDocument)
  );

  const clientNameByUid = new Map(dashboardClients.map((c) => [c.id, c.name]));

  // --- Recent clients ---
  const recentClients = dashboardClients
    .slice(0, RECENT_CLIENTS_LIMIT)
    .map(adaptServiceClientToDashboardClient);

  // --- Activity (projects + invoices only — see file header re: notes) ---
  const activity = deriveClientActivity(projects, invoices, [])
    .map(adaptActivityItem)
    .filter((item): item is ActivityItem => item !== null)
    .slice(0, ACTIVITY_LIMIT);

  // --- Messages ---
  const messages = conversations
    .map(adaptConversationToMessageItem)
    .filter((item): item is MessageItem => item !== null)
    .slice(0, MESSAGES_LIMIT);

  // --- Payments ---
  const payments = invoices
    .map((inv) =>
      adaptInvoiceToPaymentItem(
        inv,
        clientNameByUid.get(inv.clientUid) ?? "Unknown client"
      )
    )
    .filter((item): item is PaymentItem => item !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, PAYMENTS_LIMIT);

  // --- Documents ---
  const documents = recentFiles.map(adaptFileToDocumentItem);

  // --- Stat cards + revenue trend ---
  const buckets = getLastNMonthBuckets(MONTHS_OF_TREND);

  // Client count: genuinely accurate historical reconstruction — createdAt
  // is immutable, so "count where createdAt <= end of month X" really is
  // the client count as of that date. (Deleted relationships aren't
  // tracked with a deletedAt, so a deleted-then-recreated edge case would
  // slightly overcount the past — acceptable, rare.)
  const clientCreatedDates = dashboardClients
    .map((c) => c.createdAt?.toDate?.())
    .filter((d): d is Date => Boolean(d));
  const clientCountSparkline = buckets.map(({ year, month }) => {
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return clientCreatedDates.filter((d) => d <= endOfMonth).length;
  });

  // Revenue: also genuinely accurate — paidDate is a fixed historical
  // fact once set. Sparkline values are in thousands (rounded) to match
  // the mock data's scale for the mini chart — that rounding is fine for
  // a small chart, but the stat card's displayed dollar `value` below is
  // computed from the exact, unrounded total, NOT by multiplying the
  // rounded sparkline figure back out (that would silently drop whatever
  // was rounded away — e.g. an exact $84,290 would show as $84,000).
  const revenueSparkline = buckets.map(({ year, month }) => {
    const total = invoices
      .filter(
        (inv) =>
          inv.status === "paid" &&
          inv.paidDate &&
          inv.paidDate.getFullYear() === year &&
          inv.paidDate.getMonth() === month
      )
      .reduce((sum, inv) => sum + inv.amount, 0);
    return Math.round(total / 1000);
  });

  const currentMonthExactRevenue = invoices
    .filter((inv) => {
      const now = new Date();
      return (
        inv.status === "paid" &&
        inv.paidDate &&
        inv.paidDate.getFullYear() === now.getFullYear() &&
        inv.paidDate.getMonth() === now.getMonth()
      );
    })
    .reduce((sum, inv) => sum + inv.amount, 0);

  // Active projects: status is NOT historically reconstructable (no
  // status-history field), so this sparkline is "projects created per
  // month" as a directional proxy, NOT "how many were active on that
  // date." The stat's displayed `value` is the real current active
  // count — the two can legitimately disagree, that's expected.
  const projectCreatedDates = projects.map((p) => p.createdAt);
  const projectCountSparkline = buckets.map(({ year, month }) => {
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return projectCreatedDates.filter((d) => d <= endOfMonth).length;
  });

  // Pending invoices: same limitation — "invoices due in month X" is a
  // real, stable proxy (dueDate doesn't change), but isn't literally
  // "how many were pending on that date" since a since-paid invoice's
  // dueDate still falls in that bucket. Displayed `value` is the real
  // current pending count.
  const pendingProxySparkline = buckets.map(
    ({ year, month }) =>
      invoices.filter(
        (inv) =>
          inv.dueDate.getFullYear() === year && inv.dueDate.getMonth() === month
      ).length
  );

  const totalClients = dashboardClients.length;
  const activeProjects = projects.filter(
    (p) => p.status === "upcoming" || p.status === "in_progress"
  ).length;
  const revenueMTD = currentMonthExactRevenue;
  const pendingInvoicesCount = invoices.filter(
    (inv) => inv.status === "sent"
  ).length;

  const clientChange = formatChange(
    clientCountSparkline[clientCountSparkline.length - 1],
    clientCountSparkline[clientCountSparkline.length - 2] ?? 0
  );
  const projectChange = formatChange(
    projectCountSparkline[projectCountSparkline.length - 1],
    projectCountSparkline[projectCountSparkline.length - 2] ?? 0
  );
  const revenueChange = formatChange(
    revenueSparkline[revenueSparkline.length - 1],
    revenueSparkline[revenueSparkline.length - 2] ?? 0
  );
  const pendingChange = formatChange(
    pendingProxySparkline[pendingProxySparkline.length - 1],
    pendingProxySparkline[pendingProxySparkline.length - 2] ?? 0
  );

  const statCards: StatCardData[] = [
    {
      id: "s1",
      label: "Total Clients",
      value: String(totalClients),
      change: clientChange.change,
      trend: clientChange.trend,
      sparkline: clientCountSparkline,
    },
    {
      id: "s2",
      label: "Active Projects",
      value: String(activeProjects),
      change: projectChange.change,
      trend: projectChange.trend,
      sparkline: projectCountSparkline,
    },
    {
      id: "s3",
      label: "Revenue (MTD)",
      value: new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "USD",
      }).format(revenueMTD),
      change: revenueChange.change,
      trend: revenueChange.trend,
      sparkline: revenueSparkline,
    },
    {
      id: "s4",
      label: "Pending Invoices",
      value: String(pendingInvoicesCount),
      change: pendingChange.change,
      trend: pendingChange.trend,
      sparkline: pendingProxySparkline,
    },
  ];

  const revenueData: RevenuePoint[] = buckets.map((b, i) => ({
    month: b.label,
    value: revenueSparkline[i],
  }));

  return {
    recentClients,
    activity,
    messages,
    payments,
    documents,
    statCards,
    revenueData,
  };
}
