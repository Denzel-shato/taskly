// lib/note-mutations.ts
//
// Real Firestore write. Author info is passed in by the caller rather
// than looked up in here — this function is a plain async utility, not a
// React component/hook, so it can't call useAuthStore() itself (Rules of
// Hooks). The caller (a component) reads the profile with the hook and
// passes the result down.

import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import type { ClientNote } from "../types/client";
import type { CreateNoteInput } from "../types/note";

export interface NoteAuthor {
  uid: string;
  name: string;
  avatarUrl?: string | null;
}

export async function createNote(
  input: CreateNoteInput,
  agencyId: string,
  author: NoteAuthor
): Promise<ClientNote> {
  const docRef = await addDoc(collection(db, "notes"), {
    agencyId,
    clientId: input.clientId,
    projectId: input.projectId ?? null,
    authorId: author.uid,
    authorName: author.name,
    authorAvatarUrl: author.avatarUrl ?? null,
    content: input.content,
    attachmentCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    uid: docRef.id,
    clientUid: input.clientId,
    projectUid: input.projectId,
    author: {
      uid: author.uid,
      name: author.name,
      avatarUrl: author.avatarUrl ?? undefined,
    },
    content: input.content,
    attachmentCount: 0,
    createdAt: new Date(),
  };
}
