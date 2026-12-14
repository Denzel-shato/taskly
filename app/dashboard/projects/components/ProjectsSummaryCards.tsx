// app/dashboard/projects/components/ProjectsSummaryCards.tsx

import { AlertTriangle, CheckCircle2, Clock, FolderKanban } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { ProjectListItem } from "../../clients/[clientsUid]/types/project";

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

function KpiCard({ icon: Icon, label, value }: KpiCardProps) {
  return (
    <Card className="taskly-agency-project-stat">
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--taskly-rule)] bg-[var(--taskly-paper)]">
          <Icon className="h-4.5 w-4.5 text-[var(--taskly-accent)]" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}

function isOverdue(project: ProjectListItem): boolean {
  return (
    !!project.dueDate &&
    project.dueDate.getTime() < Date.now() &&
    project.status !== "completed" &&
    project.status !== "cancelled" &&
    project.status !== "archived"
  );
}

interface ProjectsSummaryCardsProps {
  projects: ProjectListItem[];
}

export function ProjectsSummaryCards({ projects }: ProjectsSummaryCardsProps) {
  const inProgress = projects.filter((p) => p.status === "in_progress").length;
  const completed = projects.filter((p) => p.status === "completed").length;
  const overdue = projects.filter(isOverdue).length;

  return (
    <div className="taskly-agency-project-stats grid grid-cols-2 gap-4 sm:grid-cols-4">
      <KpiCard
        icon={FolderKanban}
        label="Total Projects"
        value={String(projects.length)}
      />
      <KpiCard icon={Clock} label="In Progress" value={String(inProgress)} />
      <KpiCard
        icon={CheckCircle2}
        label="Completed"
        value={String(completed)}
      />
      <KpiCard icon={AlertTriangle} label="Overdue" value={String(overdue)} />
    </div>
  );
}
