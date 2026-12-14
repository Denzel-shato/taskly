"use client";

import { useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card, CardContent, CardHeader, CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { updateProject } from "../lib/update-project";
import type { ClientProject } from "../../../clients/[clientsUid]/types/client";
import type { ProjectPriority, ProjectStatus, UpdateProjectInput } from "../../../clients/[clientsUid]/types/project";
import styles from "./AgencyProjectDetail.module.css";

const STATUS_OPTIONS: ProjectStatus[] = ["upcoming", "in_progress", "completed", "cancelled", "archived"];
const PRIORITY_OPTIONS: ProjectPriority[] = ["low", "medium", "high", "urgent"];
const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming", in_progress: "In progress", completed: "Completed", cancelled: "Cancelled", archived: "Archived",
};
const PRIORITY_LABEL: Record<ProjectPriority, string> = {
  low: "Low", medium: "Medium", high: "High", urgent: "Urgent",
};

export function ProjectStatusCard({ project, onUpdated, className }: {
  project: ClientProject;
  onUpdated: (patch: Partial<ClientProject>) => void;
  className?: string;
}) {
  const profile = useAuthstore((state) => state.profile);
  const canEdit = profile?.accountType === "agency";
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [priority, setPriority] = useState<ProjectPriority>(project.priority);
  const [progress, setProgress] = useState(project.progress);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = status !== project.status || priority !== project.priority || progress !== project.progress;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const updates: UpdateProjectInput = { priority, progress };
      // Only send status when it actually changes. updateProject stamps
      // completedAt on the transition to "completed"; resending an
      // unchanged "completed" status would try to stamp it a second time,
      // which the Firestore rules correctly reject.
      if (status !== project.status) updates.status = status;
      await updateProject(project.uid, updates);
      onUpdated({ status, priority, progress });
    } catch (err) {
      console.error("[ProjectStatusCard] updateProject failed:", err);
      setError("Couldn't save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const cardClass = [styles.card, className].filter(Boolean).join(" ");

  if (!canEdit) {
    return (
      <Card className={cardClass}>
        <CardHeader className={styles.cardHeader}><CardTitle className={styles.cardTitle}>Status &amp; progress</CardTitle></CardHeader>
        <CardContent className={styles.cardContent}>
          <div className={styles.badges}>
            <span className={styles.badge}>{STATUS_LABEL[project.status]}</span>
            <span className={styles.badge}>{PRIORITY_LABEL[project.priority]}</span>
          </div>
          <div className={styles.rangeField}>
            <div className={styles.rangeHeader}><span>Progress</span><strong>{project.progress}%</strong></div>
            <div className={styles.progressTrack} role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={project.progress}><span style={{ width: project.progress + "%" }} /></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cardClass}>
      <CardHeader className={styles.cardHeader}>
        <div><p className={styles.cardEyebrow}>Delivery controls</p><CardTitle className={styles.cardTitle}>Status &amp; progress</CardTitle></div>
      </CardHeader>
      <CardContent className={styles.cardContent}>
        <div className={styles.fieldGrid}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Status</span>
            <select className={styles.select} aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value as ProjectStatus)}>
              {STATUS_OPTIONS.map((option) => <option key={option} value={option}>{STATUS_LABEL[option]}</option>)}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Priority</span>
            <select className={styles.select} aria-label="Priority" value={priority} onChange={(event) => setPriority(event.target.value as ProjectPriority)}>
              {PRIORITY_OPTIONS.map((option) => <option key={option} value={option}>{PRIORITY_LABEL[option]}</option>)}
            </select>
          </label>
        </div>
        <div className={styles.rangeField}>
          <div className={styles.rangeHeader}><span>Progress</span><strong>{progress}%</strong></div>
          <input className={styles.range} type="range" min={0} max={100} step={5} value={progress} aria-label="Project progress" onChange={(event) => setProgress(Number(event.target.value))} />
        </div>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.actions}>
          <Button onClick={handleSave} disabled={!dirty || saving}>{saving ? "Saving…" : "Save changes"}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
