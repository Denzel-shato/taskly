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

/** Shape of the data collected from the Add Client form. */
export interface NewClientInput {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

// ClientDocument and NewClientStatus removed — they belonged to the phantom
// "clients" collection clients-service.ts was writing to. The real
// document shape is AgencyClientDocument (wherever that's defined — see
// note below), used by both get-client-profile.ts and the rewritten
// clients-service.ts.
