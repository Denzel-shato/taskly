"use client";

// app/dashboard/projects/[projectsUid]/components/ProjectCommentsCard.tsx
//
// ASSUMPTION: profile shape from useAuthstore exposes uid/name/avatarUrl —
// inferred from how `actor`/`author` objects look elsewhere (ClientActivity,
// ClientNote). Adjust the field names if your auth profile differs.
//
// Comment posting is agency-only — clients can view project notes but
// never create them (matches the notes create rule, which only allows
// isAgencyOwner). The input is hidden entirely for a client viewer rather
// than shown and left to fail on submit with an unexplained permissions
// error.

import { useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { addProjectComment } from "../lib/add-project-comment";
import type { ClientNote } from "../../../clients/[clientsUid]/types/client";

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProjectCommentsCard({
  projectUid,
  clientUid,
  notes,
  onNoteAdded,
}: {
  projectUid: string;
  clientUid: string;
  notes: ClientNote[];
  onNoteAdded: (note: ClientNote) => void;
}) {
  const profile = useAuthstore((state) => state.profile);
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // agencyId === the signed-in agency's own uid, same convention used
  // throughout (CreateInvoiceDialog, get-projects-list.ts, etc).
  const canPost = profile?.uid && profile.accountType === "agency";

  async function handlePost() {
    const trimmed = content.trim();
    if (!trimmed || !profile?.uid || !canPost) return;

    setPosting(true);
    setError(null);
    try {
      await addProjectComment({
        agencyId: profile.uid,
        projectUid,
        clientUid,
        authorId: profile.uid,
        authorName: profile.fullName,
        // Profile has no avatar field at all right now (uid, email,
        // fullName, accountType, companyName?, teamSize?) — not just a
        // naming mismatch. Wire this up once one exists.
        authorAvatarUrl: null,
        content: trimmed,
      });

      // Optimistic — the write succeeded, so reflect it immediately rather
      // than waiting on a refetch. createdAt is a local estimate; a
      // refresh will replace it with the server timestamp.
      onNoteAdded({
        uid: `optimistic:${crypto.randomUUID()}`,
        clientUid,
        projectUid,
        author: {
          uid: profile.uid,
          name: profile.fullName,
          avatarUrl: undefined,
        },
        content: trimmed,
        createdAt: new Date(),
      });
      setContent("");
    } catch (err) {
      console.error("[ProjectCommentsCard] addProjectComment failed:", err);
      setError("Couldn't post your comment. Please try again.");
    } finally {
      setPosting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {canPost ? (
          <div className="space-y-2">
            <textarea
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm"
              rows={3}
              placeholder="Add a comment…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <div className="flex justify-end">
              <Button
                onClick={handlePost}
                disabled={!content.trim() || posting}
              >
                {posting ? "Posting…" : "Post comment"}
              </Button>
            </div>
          </div>
        ) : null}

        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          <ul className="space-y-4">
            {notes.map((note) => (
              <li
                key={note.uid}
                className="border-t border-border pt-3 first:border-t-0 first:pt-0"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {note.author.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(note.createdAt)}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                  {note.content}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
