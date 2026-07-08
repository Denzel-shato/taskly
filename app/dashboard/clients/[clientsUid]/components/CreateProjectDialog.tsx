"use client";

// components/clients/CreateProjectDialog.tsx
//
// Create Project dialog. clientId is fixed to the client whose profile
// page this was opened from — the user never picks a client here.

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/Dialog";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Textarea } from "./ui/TextArea";
import { Label } from "./ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/Select";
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
    setSelectedTeam((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  }

  function resetForm() {
    setName("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setSelectedTeam([]);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Project</DialogTitle>
            <DialogDescription>
              Start a new project for this client.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-1.5">
              <Label htmlFor="create-project-name">Project name</Label>
              <Input
                id="create-project-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Brand Refresh 2026"
                required
                autoFocus
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="create-project-description">Description</Label>
              <Textarea
                id="create-project-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this project about?"
                className="min-h-20 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label>Priority</Label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as ProjectPriority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="create-project-due">Due date</Label>
                <Input
                  id="create-project-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label>Assigned team</Label>
              <div className="flex flex-wrap gap-2">
                {MOCK_TEAM_DIRECTORY.map((member) => {
                  const selected = selectedTeam.includes(member.uid);
                  return (
                    <button
                      key={member.uid}
                      type="button"
                      onClick={() => toggleTeamMember(member.uid)}
                      className={
                        "rounded-full px-3 py-1.5 text-xs font-medium transition-colors " +
                        (selected
                          ? "bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-sm"
                          : "bg-muted/60 text-muted-foreground hover:bg-muted")
                      }
                    >
                      {member.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Create Project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
