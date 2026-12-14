"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card, CardContent, CardHeader, CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { updateProjectTeam } from "../lib/update-project-team";
import type { ClientProject } from "../../../clients/[clientsUid]/types/client";
import type { ProjectTeamMember } from "../../../clients/[clientsUid]/types/project";
import styles from "./AgencyProjectDetail.module.css";

function initials(name: string): string {
  return name.split(" ").map((part) => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

export function ProjectTeamCard({ project, onUpdated, className }: {
  project: ClientProject;
  onUpdated: (assignedTeam: ClientProject["assignedTeam"]) => void;
  className?: string;
}) {
  const profile = useAuthstore((state) => state.profile);
  const canEdit = profile?.accountType === "agency";
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cardClass = [styles.card, className].filter(Boolean).join(" ");

  async function persist(next: ProjectTeamMember[]) {
    setSaving(true);
    setError(null);
    try {
      await updateProjectTeam(project.uid, next);
      onUpdated(next.map((member) => ({
        uid: member.userId, name: member.name, avatarUrl: member.avatarUrl ?? undefined,
      })));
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
      ...project.assignedTeam.map((member) => ({
        userId: member.uid, name: member.name, avatarUrl: member.avatarUrl ?? null,
      })),
      { userId: "manual:" + crypto.randomUUID(), name: trimmed, avatarUrl: null },
    ];
    setName("");
    void persist(next);
  }

  function handleRemove(uid: string) {
    const next: ProjectTeamMember[] = project.assignedTeam
      .filter((member) => member.uid !== uid)
      .map((member) => ({ userId: member.uid, name: member.name, avatarUrl: member.avatarUrl ?? null }));
    void persist(next);
  }

  return (
    <Card className={cardClass}>
      <CardHeader className={styles.cardHeader}>
        <div><p className={styles.cardEyebrow}>People</p><CardTitle className={styles.cardTitle}>Project team</CardTitle></div>
      </CardHeader>
      <CardContent className={styles.cardContent}>
        {project.assignedTeam.length === 0 ? (
          <div className={styles.emptyState}>
            <strong>No one assigned yet</strong>
            <p>Add the people responsible for moving this project forward.</p>
          </div>
        ) : (
          <ul className={styles.teamList} aria-label="Project team members">
            {project.assignedTeam.map((member) => (
              <li key={member.uid} className={styles.teamMember}>
                <div className={styles.teamIdentity}>
                  <span className={styles.avatar} aria-hidden="true">{initials(member.name)}</span>
                  <span className={styles.teamName}>{member.name}</span>
                </div>
                {canEdit ? (
                  <button type="button" onClick={() => handleRemove(member.uid)} disabled={saving} className={styles.removeButton} aria-label={"Remove " + member.name}>
                    <X size={14} aria-hidden="true" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        {canEdit ? (
          <>
            <form className={styles.addTeamForm} onSubmit={(event) => { event.preventDefault(); handleAdd(); }}>
              <label className={styles.srOnly} htmlFor="project-team-member">Team member name</label>
              <input id="project-team-member" className={styles.input} aria-label="Team member name" placeholder="Add team member by name" value={name} onChange={(event) => setName(event.target.value)} disabled={saving} />
              <Button onClick={handleAdd} disabled={!name.trim() || saving} variant="outline">Add</Button>
            </form>
            <p className={styles.helper}>Manual entry until employee accounts exist.</p>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
