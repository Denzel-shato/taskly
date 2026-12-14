// app/dashboard/projects/[projectsUid]/lib/add-project-comment.ts
//
// Adds a note scoped to this project (projectId set) rather than the
// parent client generally. Writes to the same `notes` collection the
// client profile page's comments section presumably uses — ASSUMPTION,
// since I haven't seen that write path, only NoteDocument's inferred
// shape via mapNoteDoc in firestore-mappers.ts.
//
// agencyId is required on every notes write — the create rule checks
// isAgencyOwner(request.resource.data.agencyId), and the field was
// missing entirely here, so every write was denied regardless of caller.

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";

export async function addProjectComment(params: {
  agencyId: string;
  projectUid: string;
  clientUid: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  content: string;
}): Promise<void> {
  await addDoc(collection(db, "notes"), {
    agencyId: params.agencyId,
    clientId: params.clientUid,
    projectId: params.projectUid,
    authorId: params.authorId,
    authorName: params.authorName,
    authorAvatarUrl: params.authorAvatarUrl ?? null,
    content: params.content,
    attachmentCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
