// lib/types/note.ts
//
// Mirrors AgencyClientDocument/ProjectDocument's conventions: agencyId
// scoping, Timestamp fields, author denormalized onto the doc (same
// reasoning as assignedTeam on projects — avoid a lookup per note render).

import type { Timestamp } from "firebase/firestore";

/** Shape of a document as stored in the `notes` collection. */
export interface NoteDocument {
  agencyId: string;
  clientId: string; // agencyClients doc id this note belongs to
  projectId?: string; // optional — set when this note is scoped to a specific project rather than the client generally

  authorId: string;
  authorName: string;
  authorAvatarUrl?: string | null;

  content: string; // plain text today, markdown-ready shape
  attachmentCount: number;

  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

/** Data collected when adding a note. Author is resolved server-side from
 *  the authenticated user, not user-chosen — same pattern as clientId
 *  being fixed rather than picked on Create Project. */
export interface CreateNoteInput {
  clientId: string;
  projectId?: string;
  content: string;
}
