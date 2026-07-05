"use client";

// components/clients/tabs/ClientNotes.tsx
//
// Notes tab. Renders existing notes as cards (author, date, content,
// attachment indicator) and exposes an "Add Note" action gated by
// permissions.canAddNote. Content is plain text today but rendered in a
// way that's safe to swap for markdown later (see NoteContent below).

import { useState } from "react";
import { Loader2, Paperclip, StickyNote } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { Button } from "./ui/Button";
import { Avatar, AvatarFallback } from "./ui/Avatar";
import { Textarea } from "./ui/TextArea";
import { EmptyState } from "./EmptyState";
import { formatDate, getInitials } from "../lib/format";
import type { ClientNote } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

interface ClientNotesProps {
  notes: ClientNote[];
  permissions: ClientPagePermissions;
  /** Called with the note body when the user submits a new note. May
   *  return a Promise (e.g. a Firestore write) — the composer waits for
   *  it before closing and surfaces an error if it rejects. */
  onAddNote?: (content: string) => void | Promise<void>;
}

// Renders note content. Markdown-ready: swap the <p> below for a markdown
// renderer (e.g. react-markdown) without changing the surrounding card.
function NoteContent({ content }: { content: string }) {
  return (
    <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
      {content}
    </p>
  );
}

export function ClientNotes({
  notes,
  permissions,
  onAddNote,
}: ClientNotesProps) {
  const [isComposing, setIsComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sorted = [...notes].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  async function handleSubmit() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setError(null);
    setIsSaving(true);
    try {
      await onAddNote?.(trimmed);
      setDraft("");
      setIsComposing(false);
    } catch {
      setError("Something went wrong saving this note. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Notes</h3>
          <p className="text-sm text-muted-foreground">
            Internal notes about this client.
          </p>
        </div>
        {permissions.canAddNote && !isComposing && (
          <Button size="sm" onClick={() => setIsComposing(true)}>
            Add Note
          </Button>
        )}
      </div>

      {isComposing && (
        <Card>
          <CardContent className="space-y-3 pt-6">
            <Textarea
              autoFocus
              placeholder="Write a note…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="min-h-24 resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsComposing(false);
                  setDraft("");
                  setError(null);
                }}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!draft.trim() || isSaving}
              >
                {isSaving && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                Save Note
              </Button>
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
          </CardContent>
        </Card>
      )}

      {sorted.length === 0 && !isComposing ? (
        <EmptyState
          icon={StickyNote}
          title="No notes yet"
          description="Notes about this client will show up here. Add context that helps the team stay aligned."
          actionLabel={permissions.canAddNote ? "Add Note" : undefined}
          onAction={
            permissions.canAddNote ? () => setIsComposing(true) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((note) => (
            <Card
              key={note.uid}
              className="transition-colors hover:bg-accent/30"
            >
              <CardContent className="pt-6">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs">
                        {getInitials(note.author.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {note.author.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(note.createdAt)}
                      </p>
                    </div>
                  </div>
                  {!!note.attachmentCount && note.attachmentCount > 0 && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{note.attachmentCount}</span>
                    </div>
                  )}
                </div>
                <NoteContent content={note.content} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
