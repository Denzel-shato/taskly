// app/dashboard/projects/[projectsUid]/components/ProjectHeader.tsx
//
// ASSUMPTION: a `Badge` primitive exists alongside Card/Skeleton under
// clients/[clientsUid]/components/ui/ — not confirmed, only Card and
// Skeleton were shown to me. Swap for whatever you actually have if the
// name/props differ.

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Badge } from "../../../clients/[clientsUid]/components/ui/Badge";
import type { ClientProject } from "../../../clients/[clientsUid]/types/client";
import type {
  ProjectStatus,
  ProjectPriority,
  ProjectClientRef,
} from "../../../clients/[clientsUid]/types/project";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};

const STATUS_VARIANT: Record<
  ProjectStatus,
  "default" | "secondary" | "outline" | "success" | "warning" | "destructive"
> = {
  upcoming: "secondary",
  in_progress: "warning",
  completed: "success",
  cancelled: "destructive",
  archived: "secondary",
};

const PRIORITY_LABEL: Record<ProjectPriority, string> = {
  low: "Low priority",
  medium: "Medium priority",
  high: "High priority",
  urgent: "Urgent",
};

export function ProjectHeader({
  project,
  client,
}: {
  project: ClientProject;
  client: ProjectClientRef;
}) {
  return (
    <div className="taskly-agency-detail-heading space-y-2">
      <p className="taskly-eyebrow">Project record</p>
      <Link
        href={`/dashboard/clients/${client.uid}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        {client.name}
        {client.company ? ` · ${client.company}` : ""}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {project.name}
        </h1>
        <div className="flex items-center gap-2">
          <Badge variant={STATUS_VARIANT[project.status]}>
            {STATUS_LABEL[project.status]}
          </Badge>
          <Badge variant="outline">{PRIORITY_LABEL[project.priority]}</Badge>
        </div>
      </div>

      {project.description ? (
        <p className="max-w-3xl text-sm text-muted-foreground">
          {project.description}
        </p>
      ) : null}
    </div>
  );
}
