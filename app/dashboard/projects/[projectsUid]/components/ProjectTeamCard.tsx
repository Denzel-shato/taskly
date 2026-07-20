"use client";

// app/dashboard/projects/[projectsUid]/components/ProjectTeamCard.tsx
//
// STUBBED pending the employee invite + role system: there's no real user
// directory to pick from yet, so this only supports typing a name in
// manually. userId is a generated placeholder (`manual:<random>`) so it's
// obviously not a real auth uid once that system exists — makes the stub
// easy to find and rip out later rather than silently colliding with real
// userIds.

import { useState } from "react";
import { X } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { updateProjectTeam } from "../lib/update-project-team";
import type { ClientProject } from "../../../clients/[clientsUid]/types/client";
import type { ProjectTeamMember } from "../../../clients/[clientsUid]/types/project";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ProjectTeamCard({
  project,
  onUpdated,
}: {
  project: ClientProject;
  onUpdated: (assignedTeam: ClientProject["assignedTeam"]) => void;
}) {
  const profile = useAuthstore((state) => state.profile);
  const canEdit = profile?.accountType === "agency";

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function persist(next: ProjectTeamMember[]) {
    setSaving(true);
    setError(null);
    try {
      await updateProjectTeam(project.uid, next);
      onUpdated(
        next.map((member) => ({
          uid: member.userId,
          name: member.name,
          avatarUrl: member.avatarUrl ?? undefined,
        }))
      );
    } catch (err) {
      console.error("[ProjectTeamCard] updateProjectTeam failed:", err);
      setError("Couldn't update the team. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next: ProjectTeamMember[] = [
      ...project.assignedTeam.map((m) => ({
        userId: m.uid,
        name: m.name,
        avatarUrl: m.avatarUrl ?? null,
      })),
      {
        userId: `manual:${crypto.randomUUID()}`,
        name: trimmed,
        avatarUrl: null,
      },
    ];
    setName("");
    persist(next);
  }

  function handleRemove(uid: string) {
    const next: ProjectTeamMember[] = project.assignedTeam
      .filter((m) => m.uid !== uid)
      .map((m) => ({
        userId: m.uid,
        name: m.name,
        avatarUrl: m.avatarUrl ?? null,
      }));
    persist(next);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {project.assignedTeam.length === 0 ? (
          <p className="text-sm text-muted-foreground">No one assigned yet.</p>
        ) : (
          <ul className="space-y-2">
            {project.assignedTeam.map((member) => (
              <li
                key={member.uid}
                className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    {initials(member.name)}
                  </span>
                  <span className="text-sm">{member.name}</span>
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() => handleRemove(member.uid)}
                    disabled={saving}
                    className="text-muted-foreground hover:text-danger"
                    aria-label={`Remove ${member.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        {canEdit ? (
          <>
            <div className="flex gap-2">
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Add team member by name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAdd();
                  }
                }}
              />
              <Button
                onClick={handleAdd}
                disabled={!name.trim() || saving}
                variant="outline"
              >
                Add
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Manual entry until employee accounts exist.
            </p>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
