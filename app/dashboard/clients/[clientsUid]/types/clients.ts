// lib/types/client.ts
//
// Shared types for the Client Profile page (dashboard/clients/[clientUid]).
// These mirror the eventual Firestore document shapes. No Firebase logic
// lives here — this file is pure data contracts so the UI can be built
// against mocks and wired to Firestore later with no shape changes.

export type ClientStatus = "active" | "inactive" | "archived";

export interface Client {
  uid: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  status: ClientStatus;
  address?: string;
  website?: string;
  timezone?: string;
  industry?: string;
  notes?: string;
  tags?: string[];
  accountManager?: {
    uid: string;
    name: string;
    avatarUrl?: string;
  };
  healthScore?: number; // 0-100
  createdAt: Date; // "Client since"
  lastActiveAt?: Date;
}

export type ProjectStatus = "upcoming" | "in_progress" | "completed" | "cancelled" | "archived";
export type ProjectPriority = "low" | "medium" | "high" | "urgent";

export interface ClientProject {
  uid: string;
  clientUid: string;
  name: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number; // 0-100
  dueDate?: Date;
  assignedTeam: Array<{ uid: string; name: string; avatarUrl?: string }>;
  archived?: boolean;
  createdAt: Date;
}

export type InvoiceStatus = "paid" | "pending" | "overdue" | "draft";

export interface Invoice {
  uid: string;
  clientUid: string;
  number: string; // e.g. "INV-1042"
  amount: number;
  currency: string; // e.g. "USD"
  status: InvoiceStatus;
  issuedDate: Date;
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
  author: { uid: string; name: string; avatarUrl?: string };
  content: string; // plain text today, markdown-ready shape
  attachmentCount?: number;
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