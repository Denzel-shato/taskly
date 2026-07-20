"use client";

// app/dashboard/projects/[projectsUid]/components/ProjectStatusCard.tsx
//
// Editable status/priority/progress for agency accounts. Read-only
// display for client accounts — a client can see their project's status
// but shouldn't be able to change it themselves. Gated on
// profile.accountType directly rather than a specific permission, since
// no "edit_projects" permission exists yet (permissions are still
// stubbed pending the employee invite + role system — see roles.ts).
//
// ASSUMPTION: `Button`/`Badge` primitives exist alongside Card/Skeleton.
// Native <select>/<input type="range"> are used instead of guessing at
// a Select/Slider primitive's API, since those weren't shown to me —
// swap in your real ones if you have them, styling should carry over.

import { useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { Badge } from "../../../clients/[clientsUid]/components/ui/Badge";
import { updateProject } from "../lib/update-project";
import type { ClientProject } from "../../../clients/[clientsUid]/types/client";
import type {
  ProjectStatus,
  ProjectPriority,
} from "../../../clients/[clientsUid]/types/project";

const STATUS_OPTIONS: ProjectStatus[] = [
  "upcoming",
  "in_progress",
  "completed",
  "cancelled",
  "archived",
];

const PRIORITY_OPTIONS: ProjectPriority[] = ["low", "medium", "high", "urgent"];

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

export function ProjectStatusCard({
  project,
  onUpdated,
}: {
  project: ClientProject;
  onUpdated: (patch: Partial<ClientProject>) => void;
}) {
  const profile = useAuthstore((state) => state.profile);
  const canEdit = profile?.accountType === "agency";

  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [priority, setPriority] = useState<ProjectPriority>(project.priority);
  const [progress, setProgress] = useState(project.progress);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    status !== project.status ||
    priority !== project.priority ||
    progress !== project.progress;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await updateProject(project.uid, { status, priority, progress });
      onUpdated({ status, priority, progress });
    } catch (err) {
      console.error("[ProjectStatusCard] updateProject failed:", err);
      setError("Couldn't save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!canEdit) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Status &amp; progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={STATUS_VARIANT[project.status]}>
              {project.status.replace("_", " ")}
            </Badge>
            <Badge variant="outline">{project.priority} priority</Badge>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Progress</span>
              <span>{project.progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status &amp; progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Status</span>
            <select
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option.replace("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Priority</span>
            <select
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={priority}
              onChange={(e) => setPriority(e.target.value as ProjectPriority)}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-sm">
          <span className="flex items-center justify-between text-muted-foreground">
            <span>Progress</span>
            <span>{progress}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="w-full"
          />
        </label>

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={!dirty || saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
