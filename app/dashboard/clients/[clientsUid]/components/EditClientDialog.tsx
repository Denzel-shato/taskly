"use client";

// components/clients/EditClientDialog.tsx
//
// Edit Client dialog. Pre-fills from the client already loaded on the
// profile page (no extra fetch needed — the user arrived here having
// already clicked into this client). Email and status are intentionally
// not editable here: email is tied to account linking and status is
// system-managed (active/pending), per AgencyClientDocument.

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
import { updateClient } from "../lib/client-mutations";
import type { Client, UpdateClientInput } from "../types/client";
import styles from "./ClientFile.module.css";

interface EditClientDialogProps {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the merged client after a successful save, so the caller
   *  can update its local state (e.g. router.refresh() once this is wired
   *  to real Firestore, or setState in the meantime). */
  onSaved?: (updated: Client) => void;
}

function tagsToInput(tags?: string[]): string {
  return tags?.join(", ") ?? "";
}

function inputToTags(value: string): string[] {
  return value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function EditClientDialog({
  client,
  open,
  onOpenChange,
  onSaved,
}: EditClientDialogProps) {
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

  function update<K extends keyof UpdateClientInput>(
    key: K,
    value: UpdateClientInput[K]
  ) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name?.trim()) {
      setError("Name is required.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      const updated = await updateClient(client, {
        ...form,
        tags: inputToTags(tagsInput),
      });
      onSaved?.(updated);
      onOpenChange(false);
    } catch {
      setError("Something went wrong saving these changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={"max-h-[85vh] overflow-y-auto " + styles.editDialog}>
        <form onSubmit={handleSubmit} className={styles.editForm}>
          <DialogHeader>
            <DialogTitle className={styles.editDialogTitle}>Edit Client</DialogTitle>
            <DialogDescription className={styles.editDialogDescription}>
              Update {client.name}&apos;s profile information.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-1.5">
              <Label htmlFor="edit-client-name">Name</Label>
              <Input
                id="edit-client-name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                required
              />
            </div>

            <div className="grid gap-1.5">
              <Label>Email</Label>
              <Input value={client.email} disabled />
              <p className="text-xs text-muted-foreground">
                Email is tied to the client&apos;s account and can&apos;t be
                changed here.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="edit-client-company">Company</Label>
                <Input
                  id="edit-client-company"
                  value={form.company}
                  onChange={(e) => update("company", e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="edit-client-phone">Phone</Label>
                <Input
                  id="edit-client-phone"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="edit-client-website">Website</Label>
                <Input
                  id="edit-client-website"
                  value={form.website}
                  onChange={(e) => update("website", e.target.value)}
                  placeholder="example.com"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="edit-client-industry">Industry</Label>
                <Input
                  id="edit-client-industry"
                  value={form.industry}
                  onChange={(e) => update("industry", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-client-address">Address</Label>
              <Input
                id="edit-client-address"
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-client-timezone">Timezone</Label>
              <Input
                id="edit-client-timezone"
                value={form.timezone}
                onChange={(e) => update("timezone", e.target.value)}
                placeholder="America/Los_Angeles"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-client-tags">Tags</Label>
              <Input
                id="edit-client-tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Retainer, Priority, West Coast"
              />
              <p className="text-xs text-muted-foreground">Comma-separated.</p>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-client-notes">Notes</Label>
              <Textarea
                id="edit-client-notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                className="min-h-20 resize-none"
              />
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
          </div>

          <DialogFooter className={styles.editDialogFooter}>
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
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
