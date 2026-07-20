// app/dashboard/UpcomingDeadlinesCard.tsx
//
// Client-only. Project due dates only — no invoice due dates, since
// client accounts no longer have invoice visibility (roles.ts). Same
// "overdue" definition as get-calendar-events.ts, computed once in
// get-client-dashboard-overview.ts rather than re-derived here.

import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./clients/[clientsUid]/components/ui/Card";
import type { UpcomingDeadline } from "./lib/get-dashboard-overview";

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function UpcomingDeadlinesCard({
  deadlines,
}: {
  deadlines: UpcomingDeadline[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {deadlines.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing due soon.</p>
        ) : (
          deadlines.map((deadline) => (
            <Link
              key={deadline.id}
              href={deadline.href}
              className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/50"
            >
              <span className="truncate text-foreground">{deadline.title}</span>
              <span
                className={
                  deadline.isOverdue
                    ? "shrink-0 text-xs font-medium text-danger"
                    : "shrink-0 text-xs text-muted-foreground"
                }
              >
                {formatDate(deadline.date)}
              </span>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
