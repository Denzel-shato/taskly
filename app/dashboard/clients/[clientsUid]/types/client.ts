// lib/types/client.ts
//
// Shared types for the Client Profile page (dashboard/clients/[clientsUid]).
// These mirror the real `agencyClients` Firestore collection (see
// AgencyClientDocument) plus a set of OPTIONAL profile fields that don't
// exist at creation time but can be filled in later via Edit Client — the
// "quick add, flesh out later" pattern. No Firebase logic lives here.

import type { MessageAttachment } from "./message";

export type ClientStatus = "active" | "pending";

export interface Client {
  /** Firestore doc id for the agencyClients document. */
  uid: string;
  /** The agency this client belongs to — every project/invoice/note
   *  created for this client is scoped to the same agencyId. */
  agencyId: string;
  /** Linked auth account, if the client has one yet. Mirrors clientUserId. */
  userId?: string | null;

  name: string;
  email: string;
  company?: string;
  phone?: string;
  avatarUrl?: string;
  status: ClientStatus;
  notes?: string;

  // --- Profile-extension fields ---
  // Not part of the minimal creation-time schema (CreateAgencyClientInput).
  // Optional and filled in later via Edit Client. Persisting these requires
  // either extending the agencyClients document or a linked sub-document —
  // flagging that as a decision point rather than assuming.
  address?: string;
  website?: string;
  timezone?: string;
  industry?: string;
  tags?: string[];
  accountManager?: {
    uid: string;
    name: string;
    avatarUrl?: string;
  };
  healthScore?: number; // 0-100, system-computed — not user-editable

  createdAt: Date; // "Client since"
  lastActiveAt?: Date;
  activatedAt?: Date | null; // when status flipped from pending -> active
}

/** Editable fields for the Edit Client dialog. Mirrors UpdateAgencyClientInput
 *  plus the optional profile-extension fields. Email/status/linking are
 *  system-managed and excluded — not user-editable here. */
export interface UpdateClientInput {
  name?: string;
  company?: string;
  phone?: string;
  notes?: string;
  address?: string;
  website?: string;
  timezone?: string;
  industry?: string;
  tags?: string[];
}

export type ProjectStatus =
  | "upcoming"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "archived";
export type ProjectPriority = "low" | "medium" | "high" | "urgent";

export interface ClientProject {
  uid: string;
  clientUid: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number; // 0-100
  dueDate?: Date;
  assignedTeam: Array<{ uid: string; name: string; avatarUrl?: string }>;
  archived?: boolean;
  createdAt: Date;
}

export type InvoiceStatus = "draft" | "sent" | "paid";
// "overdue" is a derived display state (status === "sent" && dueDate has
// passed), not stored — see lib/invoice-helpers.ts.

export interface InvoiceLineItem {
  uid: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  uid: string;
  clientUid: string;
  /** Optional — set when this invoice bills a specific project rather
   *  than the client generally. Used by the /dashboard/projects detail
   *  page to show a project's own financials. */
  projectUid?: string;
  number: string; // e.g. "INV-1042"
  lineItems: InvoiceLineItem[];
  amount: number; // sum of lineItems
  currency: string; // e.g. "USD"
  status: InvoiceStatus;
  notes?: string;
  issuedDate?: Date; // only set once sent
  dueDate: Date;
  paidDate?: Date;
}

export type ActivityType =
  | "project_created"
  | "project_updated"
  | "invoice_created"
  | "invoice_paid"
  | "task_completed"
  | "comment_added"
  | "user_invited"
  | "client_updated"
  | "payment_received";

export interface ClientActivity {
  uid: string;
  clientUid: string;
  type: ActivityType;
  actor: { uid: string; name: string; avatarUrl?: string };
  description?: string;
  createdAt: Date;
}

export interface ClientNote {
  uid: string;
  clientUid: string;
  /** Optional — set when this note is scoped to a specific project
   *  rather than the client generally. */
  projectUid?: string;
  author: { uid: string; name: string; avatarUrl?: string };
  content: string; // plain text today, markdown-ready shape
  attachmentCount?: number;
  createdAt: Date;
}

export interface ClientMessage {
  uid: string;
  clientUid: string;
  sender: {
    uid: string;
    name: string;
    avatarUrl?: string;
    type: "agency" | "client";
  };
  content: string;
  /** Files sent alongside (or instead of) text content. Empty array when
   *  the message has no attachments — see MessageAttachment. */
  attachments?: MessageAttachment[];
  createdAt: Date;
}

export interface ClientFile {
  uid: string;
  clientUid: string;
  name: string;
  url: string;
  sizeBytes: number;
  uploadedAt: Date;
}

export interface FinancialSummary {
  totalInvoiced: number;
  totalPaid: number;
  outstanding: number;
  averageInvoice: number;
  lastPaymentDate?: Date;
  currency: string;
}

export interface ProjectProgressSummary {
  completed: number;
  inProgress: number;
  upcoming: number;
  cancelled: number;
}

/** Aggregate payload the page needs. Shape mirrors what a Firestore
 *  fetch layer (e.g. getClientProfile(clientUid)) would eventually return. */
export interface ClientProfileData {
  client: Client;
  projects: ClientProject[];
  invoices: Invoice[];
  activity: ClientActivity[];
  notes: ClientNote[];
  files: ClientFile[];
  financials: FinancialSummary;
  projectProgress: ProjectProgressSummary;
}
