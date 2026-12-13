// app/dashboard/lib/get-client-dashboard-overview.ts
//
// Client-account counterpart to get-dashboard-overview.ts. Critically
// different in one way: profile.uid for a client is NOT an agencyId —
// it's just their own Firebase Auth uid. The real agencyId (and the
// agencyClients relationship doc id, which doubles as "clientId"
// everywhere else in this app) has to be resolved first via
// getMyClientRelationships(), same as the messages/projects routes
// already do.
//
// Returns the exact same DashboardOverview shape as
// getDashboardOverview() so page.tsx's existing render logic and
// permission checks (hasPermission(...) per card) don't need to change
// at all — client's roles.ts entry already correctly excludes
// view_revenue/view_payments_card/view_clients/view_projects_card, so
// those fields are just left empty here rather than computed and then
// hidden. Only view_activity actually needs real data for a client
// today, plus Documents/Messages (which carry no permission gate at
// all — always rendered for both roles).
//
// Notes are deliberately NOT included in the client activity feed —
// notes are agency-internal by design (see the notes rule in
// firestore.rules: no client read path at all, full stop). Activity
// here is derived from projects + invoices only, same restriction as
// the agency-wide feed in get-dashboard-overview.ts, just for a
// different reason (privacy here, fan-out cost there).

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import {
  mapProjectDoc,
  mapInvoiceDoc,
  mapMessageDoc,
} from "../clients/[clientsUid]/lib/firestore-mappers";
import { deriveClientActivity } from "../clients/[clientsUid]/lib/derive-activity";
import { getRecentClientFiles } from "../clients/[clientsUid]/lib/get-client-files";
import {
  adaptActivityItem,
  adaptFileToDocumentItem,
  formatRelativeTime,
  initials,
} from "./dashboard-adapters";
import type { ProjectDocument } from "../clients/[clientsUid]/types/project";
import type { InvoiceDocument } from "../clients/[clientsUid]/types/invoice";
import type { MessageDocument } from "../clients/[clientsUid]/types/message";
import type { ActivityItem, MessageItem } from "../types/dashboard";
import type {
  DashboardOverview,
  ProjectListItemForCard,
  UpcomingDeadline,
} from "./get-dashboard-overview";
import { getAgencyBranding } from "../clients/[clientsUid]/lib/get-agency-branding";

const ACTIVITY_LIMIT = 8;

export async function getClientDashboardOverview(
  relationshipUid: string,
  agencyId: string,
  clientName: string
): Promise<DashboardOverview> {
  const [
    projectsSnap,
    invoicesSnap,
    lastMessageSnap,
    recentFiles,
    agencyBranding,
  ] = await Promise.all([
    getDocs(
      query(
        collection(db, "projects"),
        where("clientId", "==", relationshipUid)
      )
    ),
    getDocs(
      query(
        collection(db, "invoices"),
        where("clientId", "==", relationshipUid)
      )
    ),
    getDocs(
      query(
        collection(db, "messages"),
        where("clientId", "==", relationshipUid),
        orderBy("createdAt", "desc"),
        limit(1)
      )
    ),
    getRecentClientFiles(relationshipUid),
    getAgencyBranding(agencyId),
  ]);

  const projects = projectsSnap.docs.map((d) =>
    mapProjectDoc(d.id, d.data() as ProjectDocument)
  );
  const invoices = invoicesSnap.docs.map((d) =>
    mapInvoiceDoc(d.id, d.data() as InvoiceDocument)
  );

  const activity = deriveClientActivity(projects, invoices, [])
    .map(adaptActivityItem)
    .filter((item): item is ActivityItem => item !== null)
    .slice(0, ACTIVITY_LIMIT);

  const documents = recentFiles.map(adaptFileToDocumentItem);

  // Single-item "messages" preview — a client only ever has one thread
  // (with their agency), so there's no inbox to list, just the most
  // recent message in it. "unread" is the mirror image of the agency
  // side's definition: here it means the AGENCY sent last and this
  // client hasn't replied yet.
  const messages: MessageItem[] = [];
  const lastMessageDoc = lastMessageSnap.docs[0];
  if (lastMessageDoc) {
    const lastMessage = mapMessageDoc(
      lastMessageDoc.id,
      lastMessageDoc.data() as MessageDocument
    );
    const preview =
      lastMessage.content.trim() ||
      (lastMessage.attachments?.length
        ? `Sent ${lastMessage.attachments.length} file(s)`
        : "");
    messages.push({
      id: relationshipUid,
      sender: agencyBranding.name,
      initials: initials(agencyBranding.name),
      preview,
      time: formatRelativeTime(lastMessage.createdAt),
      unread: lastMessage.sender.type === "agency",
    });
  }

  // --- My Projects — straight from `projects`, already fetched above ---
  const myProjects: ProjectListItemForCard[] = projects.map((p) => ({
    uid: p.uid,
    name: p.name,
    status: p.status,
    priority: p.priority,
    progress: p.progress,
    dueDate: p.dueDate,
  }));

  // --- Upcoming deadlines — project due dates only (no invoice due
  // dates, since client no longer has invoice visibility). Exclude resolved
  // projects; unresolved past-due projects remain visible as overdue.
  const now = Date.now();
  const upcomingDeadlines: UpcomingDeadline[] = projects
    .filter((p) => p.dueDate && p.status !== "completed" && p.status !== "cancelled" && p.status !== "archived")
    .map((p) => ({
      id: p.uid,
      title: p.name,
      date: p.dueDate as Date,
      href: `/dashboard/projects/${p.uid}`,
      isOverdue:
        (p.dueDate as Date).getTime() < now &&
        p.status !== "completed" &&
        p.status !== "cancelled" &&
        p.status !== "archived",
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 5);

  // --- Agency contact — repackaging the branding already fetched above ---
  const agencyContact = {
    name: agencyBranding.name,
    logoUrl: agencyBranding.logoUrl,
    email: agencyBranding.email,
    phone: agencyBranding.phone,
    website: agencyBranding.website,
  };

  return {
    recentClients: [],
    activity,
    messages,
    payments: [],
    documents,
    statCards: [],
    revenueData: [],
    myProjects,
    upcomingDeadlines,
    agencyContact,
  };
}
