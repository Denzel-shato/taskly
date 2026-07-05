// lib/types/project.ts
//
// DRAFT — mirrors the AgencyClientDocument pattern for a new `projects`
// (or `agencyProjects`) Firestore collection. Scoped to agencyId like
// clients are; clientId links back to the agencyClients document.

import type { Timestamp } from "firebase/firestore";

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
 *  profile page. */
export interface CreateProjectInput {
  clientId: string;
  name: string;
  description?: string;
  priority?: ProjectPriority;
  dueDate?: Date;
  assignedTeam?: string[]; // userIds selected at creation
}

/** Editable fields for an existing project. */
export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  progress?: number;
  dueDate?: Date | null;
  assignedTeam?: string[];
  archived?: boolean;
}
