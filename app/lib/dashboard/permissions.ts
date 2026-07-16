export const PERMISSIONS = {
  VIEW_REVENUE: "view_revenue",
  VIEW_TEAM: "view_team",
  VIEW_CLIENTS: "view_clients",
  VIEW_PROJECTS: "view_projects",
  SEND_MESSAGES: "send_messages",
  VIEW_PAYMENTS_CARD: "view_payments_card",
  VIEW_TASKS: "view_tasks",
  VIEW_PROJECTS_CARD: "view_projects_card",
  VIEW_INVOICES: "view_invoices",
  VIEW_PAYMENTS: "view_payments",
  VIEW_ANALYTICS: "view_analytics",
  VIEW_DOCUMENTS: "view_documents",
  VIEW_ACTIVITY: "view_activity",
  // NEW — Calendar had no permission gate at all before this, so it was
  // visible to every accountType regardless of role.
  VIEW_CALENDAR: "view_calendar",
};
