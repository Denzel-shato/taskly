// lib/types/project.ts
//
// DRAFT — mirrors the AgencyClientDocument pattern for a new `projects`
// (or `agencyProjects`) Firestore collection. Scoped to agencyId like
// clients are; clientId links back to the agencyClients document.

import type { Timestamp } from "firebase/firestore";
import type {
  ClientProject,
  Invoice,
  ClientNote,
  FinancialSummary,
} from "./client";

export type ProjectStatus =
  | "upcoming"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "archived";
export type ProjectPriority = "low" | "medium" | "high" | "urgent";

/** Denormalized team member snapshot — same pattern as clientName/clientEmail
 *  being denormalized onto AgencyClientDocument, to avoid a lookup per member
 *  every time a project card renders. */
export interface ProjectTeamMember {
  userId: string;
  name: string;
  avatarUrl?: string | null;
}

/** Shape of a document as stored in the `projects` collection. */
export interface ProjectDocument {
  agencyId: string;
  clientId: string; // agencyClients doc id this project belongs to

  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;

  // Manually set for now (no task subcollection exists yet to derive this
  // from). Flagging that as a decision point: keep it manual, or build a
  // tasks system that computes it?
  progress: number; // 0-100

  assignedTeam: ProjectTeamMember[];
  archived: boolean;

  dueDate: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  completedAt: Timestamp | null;
}

/** Data collected from the Create Project form. Mirrors
 *  CreateAgencyClientInput's "quick add, flesh out later" philosophy —
 *  clientId is pre-filled since this is launched from the client's own
 *  profile page. assignedTeam stays as userIds here (not the full
 *  snapshot) since at creation time you're only picking who to invite —
 *  something server-side is expected to resolve those IDs into full
 *  ProjectTeamMember snapshots before the first write. */
export interface CreateProjectInput {
  clientId: string;
  name: string;
  description?: string;
  priority?: ProjectPriority;
  dueDate?: Date;
  assignedTeam?: string[]; // userIds selected at creation
}

/** Editable fields for an existing project.
 *
 *  assignedTeam is ProjectTeamMember[], NOT string[] — this previously
 *  didn't match ProjectDocument.assignedTeam (the denormalized
 *  {userId, name, avatarUrl} snapshot), which meant a naive
 *  updateProject(uid, { assignedTeam: [...ids] }) would've overwritten
 *  the real snapshot array with bare id strings and broken every card
 *  that reads member.name/avatarUrl. Editing an existing project's team
 *  means directly manipulating the snapshot array (add/remove a member),
 *  not re-resolving IDs the way CreateProjectInput does. */
export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  progress?: number;
  dueDate?: Date | null;
  assignedTeam?: ProjectTeamMember[];
  archived?: boolean;
}

// --- Types for the /dashboard/projects list + detail routes ---
// Added here (rather than a separate types folder) since these routes
// share this file's types instead of duplicating them.

/** Minimal client reference shown on a project's own header/breadcrumb —
 *  not the full Client shape, just enough to link back and display.
 *
 *  UPDATED: added email/phone/address. Previously this only had enough
 *  for a header/breadcrumb, but sendInvoiceNotification's PDF generation
 *  needs these to print a correct billing address on invoices sent from
 *  a project page. getProjectProfile must be updated to actually populate
 *  them (see note there) — adding them to the type alone doesn't make the
 *  data appear. */
export interface ProjectClientRef {
  uid: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
}

/** A row in the all-projects list — the client's name is denormalized
 *  onto the row at fetch time (joined from agencyClients) so the table
 *  doesn't need a lookup per row. */
export interface ProjectListItem {
  uid: string;
  clientUid: string;
  clientName: string;
  name: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  dueDate?: Date;
  assignedTeam: Array<{ uid: string; name: string; avatarUrl?: string }>;
  createdAt: Date;
}

/** Everything the project detail page needs. invoices/notes here are
 *  filtered to this project specifically (projectId match), not every
 *  invoice/note belonging to the parent client. */
export interface ProjectProfileData {
  project: ClientProject;
  client: ProjectClientRef;
  invoices: Invoice[];
  notes: ClientNote[];
  financials: FinancialSummary;
}
