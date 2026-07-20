// app/dashboard/ClientProjectsCard.tsx
//
// Client-only. Compact version of what the full /dashboard/projects
// list shows — just enough to glance at status/progress from the home
// dashboard, links out to the real project detail page for anything
// more.

import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./clients/[clientsUid]/components/ui/Card";
import { Badge } from "./clients/[clientsUid]/components/ui/Badge";
import type { ProjectListItemForCard } from "./lib/get-dashboard-overview";

const STATUS_VARIANT: Record<
  ProjectListItemForCard["status"],
  "default" | "secondary" | "outline" | "success" | "warning" | "destructive"
> = {
  upcoming: "secondary",
  in_progress: "warning",
  completed: "success",
  cancelled: "destructive",
  archived: "secondary",
};

export default function ClientProjectsCard({
  projects,
}: {
  projects: ProjectListItemForCard[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Projects</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">No projects yet.</p>
        ) : (
          projects.slice(0, 5).map((project) => (
            <Link
              key={project.uid}
              href={`/dashboard/projects/${project.uid}`}
              className="block space-y-1.5 rounded-md border border-border px-3 py-2.5 text-sm hover:bg-muted/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-foreground">
                  {project.name}
                </span>
                <Badge variant={STATUS_VARIANT[project.status]}>
                  {project.status.replace("_", " ")}
                </Badge>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
