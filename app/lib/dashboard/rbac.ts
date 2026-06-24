import { ROLE_PERMISSIONS } from "./roles";
type Permission =
  | "view_revenue"
  | "view_team"
  | "view_projects"
  | "send_messages";
export function hasPermission(
  role: keyof typeof ROLE_PERMISSIONS ,
  permission: Permission
) {
  return ROLE_PERMISSIONS[role].includes(permission);
}