import type { Timestamp } from "firebase/firestore";

export type ClientStatus = "active" | "pending" | "inactive";

export interface Client {
  id: string;
  name: string;
  initials: string;
  company: string;
  email: string;
  phone: string;
  status: ClientStatus;
  activeProjects: number;
  revenue: number;
  lastContact: string;
  joinedDate: string;
  createdAt?: Timestamp;
}

/** Status options selectable in the Add Client form. "pending" is reserved for a future workflow. */
export type NewClientStatus = "active" | "inactive";

/** Shape of a client document as stored in Firestore. */
export interface ClientDocument {
  ownerId: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  status: ClientStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

/** Shape of the data collected from the Add Client form. */
export interface NewClientInput {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  status: NewClientStatus;
}