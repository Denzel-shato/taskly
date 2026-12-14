"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Dialog } from "@/app/components/taskly/primitives/Dialog";
import { Button } from "@/app/components/taskly/primitives/Button";
import styles from "@/app/components/taskly/primitives/WorkspaceDialog.module.css";
import { createProject } from "../lib/project-mutations";
import { MOCK_TEAM_DIRECTORY } from "../lib/team-directory";
import type { CreateProjectInput, ProjectPriority } from "../types/project";
import type { ClientProject } from "../types/client";

interface CreateProjectDialogProps {
  clientId: string;
  agencyId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (project: ClientProject) => void;
}

const PRIORITY_OPTIONS: { value: ProjectPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export function CreateProjectDialog({
  clientId,
  agencyId,
  open,
  onOpenChange,
  onCreated,
}: CreateProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<ProjectPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleTeamMember(uid: string) {
    setSelectedTeam(previous => previous.includes(uid)
      ? previous.filter(id => id !== uid)
      : [...previous, uid]);
  }

  function resetForm() {
    setName("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setSelectedTeam([]);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      const input: CreateProjectInput = {
        clientId,
        name: name.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        assignedTeam: selectedTeam,
      };
      const project = await createProject(input, agencyId);
      onCreated?.(project);
      resetForm();
      onOpenChange(false);
    } catch {
      setError("Something went wrong creating this project. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create Project"
      description="Set up the work, agree on a priority and keep the next milestone visible."
      className="taskly-dialog--roomy"
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
          <Button type="submit" form="create-project-form" disabled={isSaving}>
            {isSaving ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" />Creating…</> : "Create project"}
          </Button>
        </>
      }
    >
      <form id="create-project-form" className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          <span className={styles.label}>Project name</span>
          <input
            className={styles.input}
            id="create-project-name"
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="Brand refresh"
            required
            autoFocus
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Description</span>
          <textarea
            className={`${styles.input} ${styles.textarea}`}
            id="create-project-description"
            value={description}
            onChange={event => setDescription(event.target.value)}
            placeholder="What needs to be delivered?"
          />
        </label>

        <div className={styles.fieldGrid}>
          <label className={styles.field} htmlFor="create-project-priority">
            <span className={styles.label}>Priority</span>
            <select
              className={styles.input}
              id="create-project-priority"
              value={priority}
              onChange={event => setPriority(event.target.value as ProjectPriority)}
            >
              {PRIORITY_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label className={styles.field} htmlFor="create-project-due">
            <span className={styles.label}>Due date <span>(optional)</span></span>
            <input
              className={styles.input}
              id="create-project-due"
              type="date"
              value={dueDate}
              onChange={event => setDueDate(event.target.value)}
            />
          </label>
        </div>

        <fieldset className={styles.section}>
          <legend className={styles.sectionTitle}>Assigned team</legend>
          <div className={styles.teamList}>
            {MOCK_TEAM_DIRECTORY.map(member => {
              const selected = selectedTeam.includes(member.uid);
              return (
                <button
                  key={member.uid}
                  type="button"
                  className={styles.teamChip}
                  aria-pressed={selected}
                  onClick={() => toggleTeamMember(member.uid)}
                >
                  {member.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        {error && <p className={styles.error} role="alert">{error}</p>}
      </form>
    </Dialog>
  );
}
