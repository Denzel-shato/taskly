import { ROLE_PERMISSIONS } from "./roles";
export type Permission =
  | "view_revenue"
  | "view_team"
  | "view_projects"
  | "send_messages"
  | "view_payments_card"
  | "view_tasks"
  | "view_clients"
  | "view_projects_card"
  | "view_invoices"
  | "view_payments"
  | "view_analytics"
  | "view_documents"
  | "view_activity"
  | "view_calendar"
export function hasPermission(
  role: keyof typeof ROLE_PERMISSIONS ,
  permission: Permission
) {
  return ROLE_PERMISSIONS[role].includes(permission);
}