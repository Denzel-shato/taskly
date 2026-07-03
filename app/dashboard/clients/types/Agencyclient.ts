import type { Timestamp } from "firebase/firestore";

/**
 * A relationship can only ever be "active" (linked to a real user account)
 * or "pending" (no matching account yet). There is no "inactive" state here —
 * that concept belongs to the old standalone `clients` collection.
 */
export type AgencyClientStatus = "active" | "pending";

/** Shape of a document as stored in the `agencyClients` collection. */
export interface AgencyClientDocument {
  agencyId: string;
  clientUserId: string | null;
  clientEmail: string;
  clientName: string;
  company: string;
  phone: string;
  notes: string;
  revenue: number;
  activeProjects: number;
  status: AgencyClientStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  activatedAt: Timestamp | null;
}

/** Data collected from the Add Client form, before status/linking is resolved. */
export interface CreateAgencyClientInput {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  notes?: string;
}

/** Editable fields for an existing relationship. Status/linking are system-managed, not user-editable. */
export interface UpdateAgencyClientInput {
  clientName?: string;
  company?: string;
  phone?: string;
  notes?: string;
}

/** Minimal shape needed to run auto-activation — accepts a Firebase Auth User directly. */
export interface AuthenticatedUserLike {
  uid: string;
  email: string | null;
}