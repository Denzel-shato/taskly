// lib/message-mutations.ts
//
// Real Firestore write, now with attachment support. Sender info is
// passed in by the caller — same reasoning as note-mutations.ts: this is
// a plain async function, not a component/hook, so it can't read auth
// state or Zustand itself.
//
// Upload sequence: the message doc is created first (with an empty
// attachments array) so we have a stable messageId to scope the Storage
// path under. Files are then uploaded to
//   messages/{agencyId}/{clientId}/{messageId}/{timestamp}-{filename}
// and the doc is patched with the resulting download URLs. If a message
// has no files, this is skipped entirely — one Firestore write, same as
// before.

import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../../../lib/firebase/client";
import type { ClientMessage } from "../types/client";
import type { CreateMessageInput, MessageAttachment } from "../types/message";

export interface MessageSender {
  uid: string;
  name: string;
  avatarUrl?: string | null;
}

async function uploadMessageAttachments(
  agencyId: string,
  clientId: string,
  messageId: string,
  files: File[],
  onProgress?: (percent: number) => void
): Promise<MessageAttachment[]> {
  const attachments: MessageAttachment[] = [];

  // Sequential rather than Promise.all — keeps the combined progress
  // percentage simple and predictable (file 1 of 3, then 2 of 3, etc.)
  // instead of averaging several concurrent progress streams.
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const path = `messages/${agencyId}/${clientId}/${messageId}/${Date.now()}-${file.name}`;
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file);

    await new Promise<void>((resolve, reject) => {
      task.on(
        "state_changed",
        () => {
          // Per-file granularity isn't surfaced — onProgress below reports
          // "files completed" rather than bytes, which is enough for the
          // composer's "Uploading… n%" line without extra state.
        },
        (uploadError) => reject(uploadError),
        () => resolve()
      );
    });

    const url = await getDownloadURL(task.snapshot.ref);
    attachments.push({
      name: file.name,
      url,
      contentType: file.type || "application/octet-stream",
      sizeBytes: file.size,
    });

    onProgress?.(Math.round(((i + 1) / files.length) * 100));
  }

  return attachments;
}

export async function sendMessage(
  input: CreateMessageInput,
  agencyId: string,
  sender: MessageSender,
  files: File[] = [],
  onUploadProgress?: (percent: number) => void
): Promise<ClientMessage> {
  const docRef = await addDoc(collection(db, "messages"), {
    agencyId,
    clientId: input.clientId,
    senderId: sender.uid,
    senderType: "agency",
    senderName: sender.name,
    senderAvatarUrl: sender.avatarUrl ?? null,
    content: input.content,
    attachments: [],
    createdAt: serverTimestamp(),
  });

  let attachments: MessageAttachment[] = [];
  if (files.length > 0) {
    attachments = await uploadMessageAttachments(
      agencyId,
      input.clientId,
      docRef.id,
      files,
      onUploadProgress
    );
    await updateDoc(doc(db, "messages", docRef.id), { attachments });
  }

  return {
    uid: docRef.id,
    clientUid: input.clientId,
    sender: {
      uid: sender.uid,
      name: sender.name,
      avatarUrl: sender.avatarUrl ?? undefined,
      type: "agency",
    },
    content: input.content,
    attachments,
    createdAt: new Date(),
  };
}