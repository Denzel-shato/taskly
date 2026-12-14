import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
  pageTitle: string;
  breadcrumb: string[];
}

// The authenticated route layout owns the single workspace header and navigation.
// Keep this content wrapper so the existing dashboard page requires no data changes.
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <div className="taskly-dashboard-content">{children}</div>;
}
