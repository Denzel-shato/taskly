// components/clients/tabs/ClientOverview.tsx
import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { ProjectProgressCard } from "./ProjectProgressCard";
import { FinancialSummary } from "./FinancialSummary";
import { ClientActivityTimelineList } from "./ClientActivityTimelineList";
import { EmptyState } from "./EmptyState";
import type { ClientProfileData } from "../types/clients";
import { ClientInfoCard } from "./ClientsInfoCard";

interface ClientOverviewProps {
  data: ClientProfileData;
}

export function ClientOverview({ data }: ClientOverviewProps) {
  const recentActivity = [...data.activity]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-4 pt-4 lg:grid-cols-2">
      <ClientInfoCard client={data.client} />
      <ProjectProgressCard progress={data.projectProgress} />

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivity.length > 0 ? (
            <ClientActivityTimelineList activity={recentActivity} />
          ) : (
            <EmptyState
              icon={Activity}
              title="No activity yet"
              description="Activity from this client's projects and invoices will show up here."
            />
          )}
        </CardContent>
      </Card>

      <div className="lg:col-span-2">
        <FinancialSummary financials={data.financials} />
      </div>
    </div>
  );
}