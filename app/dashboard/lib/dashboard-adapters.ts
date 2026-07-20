// app/dashboard/lib/dashboard-adapters.ts
//
// Pure mapping functions — real data in, dashboard/types/dashboard.ts
// shapes out. No Firestore calls live here; get-dashboard-overview.ts
// does the fetching and calls these to transform what it gets back.

import type {
  ClientActivity,
  Invoice,
} from "../clients/[clientsUid]/types/client";
import type { ConversationSummary } from "../clients/[clientsUid]/types/message";
import type {
  Client as DashboardClient,
  ActivityItem,
  ActivityType as DashboardActivityType,
  MessageItem,
  PaymentItem,
  PaymentStatus,
  DocumentItem,
  DocumentKind,
} from "../types/dashboard";

// --- Formatting helpers shared across every card ---

export function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24)
    return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileKindFromName(name: string): DocumentKind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext))
    return "image";
  if (["xls", "xlsx", "csv"].includes(ext)) return "sheet";
  if (["doc", "docx"].includes(ext)) return "doc";
  return "pdf";
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Last `count` calendar months, oldest first, ending with the current
 *  month — the bucketing scheme every "monthly trend" derivation below
 *  shares, so a sparkline and its stat card always line up. */
export function getLastNMonthBuckets(
  count: number
): Array<{ year: number; month: number; label: string }> {
  const buckets: Array<{ year: number; month: number; label: string }> = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      label: d.toLocaleDateString(undefined, { month: "short" }),
    });
  }
  return buckets;
}

// --- Activity ---
//
// ClientActivity's ActivityType (project_created, invoice_created,
// invoice_paid, comment_added, ...) doesn't line up with the dashboard's
// narrower mock-derived ActivityType (invoice_sent, client_registered,
// message_received, project_approved, payment_received). Mapped onto
// the closest existing value rather than inventing new enum members —
// ActivityTimeline.tsx (not seen) may key an icon lookup off this exact
// union, and an unrecognized value could silently render nothing.
const ACTIVITY_TYPE_MAP: Partial<
  Record<ClientActivity["type"], DashboardActivityType>
> = {
  project_created: "project_approved",
  invoice_created: "invoice_sent",
  invoice_paid: "payment_received",
  comment_added: "message_received",
};

const ACTIVITY_TITLE: Record<DashboardActivityType, string> = {
  invoice_sent: "Invoice sent",
  client_registered: "New client registered",
  message_received: "New comment",
  project_approved: "New project created",
  payment_received: "Payment received",
};

/** Returns null for ClientActivity types with no reasonable dashboard
 *  equivalent (project_updated, task_completed, user_invited,
 *  client_updated) — better to omit than force a misleading label. */
export function adaptActivityItem(
  activity: ClientActivity
): ActivityItem | null {
  const type = ACTIVITY_TYPE_MAP[activity.type];
  if (!type) return null;

  return {
    id: activity.uid,
    type,
    title: ACTIVITY_TITLE[type],
    description: activity.description ?? "",
    time: formatRelativeTime(activity.createdAt),
  };
}

// --- Messages ---
//
// "unread" has no real backing field anywhere (no read-receipt tracking
// on MessageDocument) — approximated as "the client sent the last
// message and the agency hasn't replied yet," which is a genuine signal
// worth surfacing even though it isn't literal read state.
export function adaptConversationToMessageItem(
  conversation: ConversationSummary
): MessageItem | null {
  const { lastMessage } = conversation;
  if (!lastMessage) return null;

  const preview =
    lastMessage.content.trim() ||
    (lastMessage.attachments?.length
      ? `Sent ${lastMessage.attachments.length} file(s)`
      : "");

  return {
    id: conversation.clientUid,
    sender: conversation.clientName,
    initials: initials(conversation.clientName),
    preview,
    time: formatRelativeTime(lastMessage.createdAt),
    unread: lastMessage.sender.type === "client",
  };
}

// --- Payments ---
//
// Invoice.status is "draft" | "sent" | "paid" — there is no "failed"
// concept anywhere in the real schema (that would mean a payment attempt
// bounced, which nothing currently tracks). Drafts are excluded (not a
// payment event yet); "sent" maps to "pending". "failed" is simply never
// produced by this mapping — a real gap if failed-payment tracking ever
// becomes a requirement, not something to fake here.
const PAYMENT_STATUS_MAP: Partial<Record<Invoice["status"], PaymentStatus>> = {
  sent: "pending",
  paid: "paid",
};

export function adaptInvoiceToPaymentItem(
  invoice: Invoice,
  clientName: string
): PaymentItem | null {
  const status = PAYMENT_STATUS_MAP[invoice.status];
  if (!status) return null;

  const date = invoice.paidDate ?? invoice.issuedDate ?? invoice.dueDate;

  return {
    id: invoice.uid,
    client: clientName,
    amount: invoice.amount,
    status,
    date: date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
  };
}

// --- Documents ---
export function adaptFileToDocumentItem(file: {
  uid: string;
  name: string;
  sizeBytes: number;
  uploadedAt: Date;
}): DocumentItem {
  return {
    id: file.uid,
    name: file.name,
    kind: fileKindFromName(file.name),
    size: formatFileSize(file.sizeBytes),
    updatedAt: formatRelativeTime(file.uploadedAt),
  };
}

// --- Recent clients ---
//
// Adapts the real `Client` shape returned by
// app/dashboard/clients/services/AgencyClients.ts (id/name/initials/
// company/email/phone/status/activeProjects/revenue/lastContact/
// joinedDate/createdAt) onto dashboard/types/dashboard.ts's much
// narrower Client (id/name/initials/email/company/status/dateJoined) —
// two different type files both named "Client", same duplication
// pattern as Agencyclient.ts vs agency-client.ts.
export function adaptServiceClientToDashboardClient(client: {
  id: string;
  name: string;
  initials: string;
  email: string;
  company: string;
  status: string;
  joinedDate: string;
}): DashboardClient {
  return {
    id: client.id,
    name: client.name,
    initials: client.initials,
    email: client.email,
    company: client.company,
    // AgencyClientStatus (active|pending) is a subset of the dashboard's
    // ClientStatus (active|pending|inactive) — "inactive" simply never
    // occurs from real data, that value only ever existed in mock data.
    status: client.status as DashboardClient["status"],
    dateJoined: client.joinedDate,
  };
}
