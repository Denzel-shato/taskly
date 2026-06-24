export type ClientStatus = "active" | "pending" | "inactive";

export interface Client {
  id: string;
  name: string;
  initials: string;
  email: string;
  company: string;
  status: ClientStatus;
  dateJoined: string;
}

export type ActivityType =
  | "invoice_sent"
  | "client_registered"
  | "message_received"
  | "project_approved"
  | "payment_received";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  time: string;
}

export type TaskPriority = "high" | "medium" | "low";

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  online: boolean;
}

export type DocumentKind = "pdf" | "doc" | "sheet" | "image";

export interface DocumentItem {
  id: string;
  name: string;
  kind: DocumentKind;
  size: string;
  updatedAt: string;
}

export interface MessageItem {
  id: string;
  sender: string;
  initials: string;
  preview: string;
  time: string;
  unread: boolean;
}

export type PaymentStatus = "paid" | "pending" | "failed";

export interface PaymentItem {
  id: string;
  client: string;
  amount: number;
  status: PaymentStatus;
  date: string;
}

export type StatTrend = "up" | "down";

export interface StatCardData {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: StatTrend;
  sparkline: number[];
}

export interface RevenuePoint {
  month: string;
  value: number;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}
