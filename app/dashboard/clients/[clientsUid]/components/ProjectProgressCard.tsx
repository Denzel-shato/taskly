// components/clients/ProjectProgressCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { Progress } from "./ui/Progress";
import type { ProjectProgressSummary } from "../types/client";

interface ProjectProgressCardProps {
  progress: ProjectProgressSummary;
}

const ROWS: Array<{
  key: keyof ProjectProgressSummary;
  label: string;
  colorClass: string;
}> = [
  { key: "completed", label: "Completed", colorClass: "bg-success" },
  { key: "inProgress", label: "In Progress", colorClass: "bg-[var(--taskly-accent)]" },
  { key: "upcoming", label: "Upcoming", colorClass: "bg-muted-foreground" },
  { key: "cancelled", label: "Cancelled", colorClass: "bg-danger" },
];

export function ProjectProgressCard({ progress }: ProjectProgressCardProps) {
  const total =
    progress.completed +
    progress.inProgress +
    progress.upcoming +
    progress.cancelled;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {ROWS.map((row) => {
          const value = progress[row.key];
          const percent = total > 0 ? Math.round((value / total) * 100) : 0;
          return (
            <div key={row.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2 text-foreground">
                  <span
                    className={`h-2 w-2 rounded-full ${row.colorClass}`}
                    aria-hidden="true"
                  />
                  {row.label}
                </span>
                <span className="text-muted-foreground">{value}</span>
              </div>
              <Progress value={percent} className="h-1.5" />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
