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
}