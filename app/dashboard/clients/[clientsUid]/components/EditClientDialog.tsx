"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@/app/components/taskly/primitives/Dialog";
import { Button } from "@/app/components/taskly/primitives/Button";
import { TextField } from "@/app/components/taskly/primitives/TextField";
import styles from "@/app/components/taskly/primitives/WorkspaceDialog.module.css";
import { updateClient } from "../lib/client-mutations";
import type { Client, UpdateClientInput } from "../types/client";

interface EditClientDialogProps {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (updated: Client) => void;
}

function tagsToInput(tags?: string[]): string {
  return tags?.join(", ") ?? "";
}

function inputToTags(value: string): string[] {
  return value.split(",").map(tag => tag.trim()).filter(Boolean);
}

export function EditClientDialog({ client, open, onOpenChange, onSaved }: EditClientDialogProps) {
  const [form, setForm] = useState<UpdateClientInput>({
    name: client.name,
    company: client.company ?? "",
    phone: client.phone ?? "",
    notes: client.notes ?? "",
    address: client.address ?? "",
    website: client.website ?? "",
    timezone: client.timezone ?? "",
    industry: client.industry ?? "",
    tags: client.tags ?? [],
  });
  const [tagsInput, setTagsInput] = useState(tagsToInput(client.tags));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof UpdateClientInput>(key: K, value: UpdateClientInput[K]) {
    setForm(previous => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name?.trim()) {
      setError("Name is required.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      const updated = await updateClient(client, { ...form, tags: inputToTags(tagsInput) });
      onSaved?.(updated);
      onOpenChange(false);
    } catch {
      setError("Something went wrong saving these changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Client"
      description={`Update the details for ${client.name}.`}
      className="taskly-dialog--wide"
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
          <Button type="submit" form="edit-client-form" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </>
      }
    >
      <form id="edit-client-form" className={styles.form} onSubmit={handleSubmit}>
        <TextField
          id="edit-client-name"
          label="Name"
          value={form.name ?? ""}
          onChange={event => update("name", event.target.value)}
          required
        />
        <TextField
          id="edit-client-email"
          label="Email"
          value={client.email}
          disabled
          hint="Email is tied to the client account and cannot be changed here."
        />
        <div className={styles.fieldGrid}>
          <TextField id="edit-client-company" label="Company" value={form.company ?? ""} onChange={event => update("company", event.target.value)} />
          <TextField id="edit-client-phone" label="Phone" value={form.phone ?? ""} onChange={event => update("phone", event.target.value)} />
          <TextField id="edit-client-website" label="Website" value={form.website ?? ""} onChange={event => update("website", event.target.value)} placeholder="example.com" />
          <TextField id="edit-client-industry" label="Industry" value={form.industry ?? ""} onChange={event => update("industry", event.target.value)} />
        </div>
        <div className={styles.fieldGrid}>
          <TextField id="edit-client-address" label="Address" value={form.address ?? ""} onChange={event => update("address", event.target.value)} />
          <TextField id="edit-client-timezone" label="Timezone" value={form.timezone ?? ""} onChange={event => update("timezone", event.target.value)} placeholder="America/Los_Angeles" />
        </div>
        <TextField id="edit-client-tags" label="Tags" value={tagsInput} onChange={event => setTagsInput(event.target.value)} hint="Separate tags with commas." />
        <label className={styles.field}>
          <span className={styles.label}>Notes</span>
          <textarea
            className={`${styles.input} ${styles.textarea}`}
            id="edit-client-notes"
            value={form.notes ?? ""}
            onChange={event => update("notes", event.target.value)}
          />
        </label>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </form>
    </Dialog>
  );
}
