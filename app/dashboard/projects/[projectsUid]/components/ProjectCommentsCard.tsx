"use client";

import { useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card, CardContent, CardHeader, CardTitle,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../../clients/[clientsUid]/components/ui/Button";
import { addProjectComment } from "../lib/add-project-comment";
import type { ClientNote } from "../../../clients/[clientsUid]/types/client";
import styles from "./AgencyProjectDetail.module.css";

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function ProjectCommentsCard({ projectUid, clientUid, notes, onNoteAdded, className }: {
  projectUid: string;
  clientUid: string;
  notes: ClientNote[];
  onNoteAdded: (note: ClientNote) => void;
  className?: string;
}) {
  const profile = useAuthstore((state) => state.profile);
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canPost = profile?.uid && profile.accountType === "agency";
  const cardClass = [styles.card, className].filter(Boolean).join(" ");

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
        authorAvatarUrl: null,
        content: trimmed,
      });
      onNoteAdded({
        uid: "optimistic:" + crypto.randomUUID(),
        clientUid,
        projectUid,
        author: { uid: profile.uid, name: profile.fullName, avatarUrl: undefined },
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
    <Card className={cardClass}>
      <CardHeader className={styles.cardHeader}>
        <div><p className={styles.cardEyebrow}>Updates</p><CardTitle className={styles.cardTitle}>Project notes</CardTitle></div>
        <span className={styles.commentCount}>{notes.length}</span>
      </CardHeader>
      <CardContent className={styles.cardContent}>
        {canPost ? (
          <form className={styles.commentComposer} onSubmit={(event) => { event.preventDefault(); void handlePost(); }}>
            <label className={styles.srOnly} htmlFor="project-comment">Add a project comment</label>
            <textarea id="project-comment" className={styles.textarea} aria-label="Add a project comment" rows={3} placeholder="Record a decision, update or next step…" value={content} onChange={(event) => setContent(event.target.value)} />
            {error ? <p className={styles.error} role="alert">{error}</p> : null}
            <div className={styles.commentComposerFooter}>
              <Button type="submit" disabled={!content.trim() || posting}>{posting ? "Posting…" : "Post comment"}</Button>
            </div>
          </form>
        ) : null}
        {notes.length === 0 ? (
          <div className={styles.emptyState}><strong>No project notes yet</strong><p>Decisions and updates shared with the project will appear here.</p></div>
        ) : (
          <ol className={styles.commentList} aria-label="Project notes">
            {notes.map((note) => (
              <li key={note.uid} className={styles.commentItem}>
                <div className={styles.commentMeta}>
                  <strong className={styles.commentAuthor}>{note.author.name}</strong>
                  <time className={styles.commentDate} dateTime={note.createdAt.toISOString()}>{formatDate(note.createdAt)}</time>
                </div>
                <p className={styles.commentBody}>{note.content}</p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
