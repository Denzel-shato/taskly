// components/clients/ClientActivityTab.tsx
//
// Full Activity tab. Wraps the shared ClientActivityTimelineList (also used
// by Overview's "Recent Activity" card) in a card with a header and empty
// state. Designed to be infinitely extendable — swap `activity` for a
// paginated/streamed list later without changing this component's shape.

import { Activity as ActivityIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { EmptyState } from "./EmptyState";
import { ClientActivityTimelineList } from "./ClientActivityTimelineList";
import type { ClientActivity } from "../types/clients";

interface ClientActivityTabProps {
  activity: ClientActivity[];
}

export function ClientActivityTab({ activity }: ClientActivityTabProps) {
  return (
    <div className="animate-in fade-in duration-300">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? (
            <EmptyState
              icon={ActivityIcon}
              title="No activity yet"
              description="Actions taken on this client's projects, invoices, and details will show up here."
            />
          ) : (
            <ClientActivityTimelineList activity={activity} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}