// lib/mock/note-mutations.ts
//
// Temporary mock mutation layer. Replace the body of `createNote` with a
// real Firestore write, e.g.:
//
//   await addDoc(collection(db, "notes"), {
//     agencyId,
//     clientId: input.clientId,
//     authorId: currentUser.uid,
//     authorName: currentUser.name,
//     authorAvatarUrl: currentUser.avatarUrl ?? null,
//     content: input.content,
//     attachmentCount: 0,
//     createdAt: serverTimestamp(),
//     updatedAt: serverTimestamp(),
//   });
//
// The author below is a placeholder — your app already has a currentUser
// concept (see Navbar.tsx), so wire this to whatever provides that (an
// auth context, a session hook, etc.) instead of a hardcoded stand-in.

import type { ClientNote } from "../types/client";
import type { CreateNoteInput } from "../types/note";

let mockNoteCounter = 100;

const PLACEHOLDER_AUTHOR = { uid: "current_user", name: "You" };

export async function createNote(input: CreateNoteInput): Promise<ClientNote> {
  // Simulates network latency so the composer's saving state is visible.
  await new Promise((resolve) => setTimeout(resolve, 350));

  mockNoteCounter += 1;

  return {
    uid: `note_${mockNoteCounter}`,
    clientUid: input.clientId,
    author: PLACEHOLDER_AUTHOR,
    content: input.content,
    attachmentCount: 0,
    createdAt: new Date(),
  };
}
