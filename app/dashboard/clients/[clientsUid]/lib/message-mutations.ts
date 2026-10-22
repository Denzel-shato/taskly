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
//
// FIXED: senderType was previously hardcoded to "agency" on every write,
// regardless of who actually sent the message. Since ChatView.tsx is
// reused by both agency and client accounts, a client sending a message
// through their own dashboard would have had it mislabeled as sent by
// the agency — wrong bubble alignment, wrong "You:" prefix in the
// messages inbox. senderType is now a real parameter, defaulting to
// "agency" so every existing call site (ChatView's old behavior,
// send-invoice-via-chat.ts) keeps working unchanged unless it explicitly
// passes "client".

import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../../../lib/firebase/client";
import type { ClientMessage } from "../types/client";
import type {
  CreateMessageInput,
  MessageAttachment,
  MessageSenderType,
} from "../types/message";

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
    const path = `messages/${agencyId}/${clientId}/${messageId}/${Date.now()}-${
      file.name
    }`;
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
  onUploadProgress?: (percent: number) => void,
  senderType: MessageSenderType = "agency"
): Promise<ClientMessage> {
  // Generate the doc ID up front so uploadMessageAttachments can key the
  // storage path off it, and the message can be created ONCE with its real
  // attachments already attached — messages are immutable by design
  // (`allow update, delete: if false`), so the old create-then-updateDoc
  // flow was guaranteed to fail on every attachment: the update step had
  // no rule path at all, not a permissions gap to patch, a boundary that
  // was working exactly as intended.
  const messageRef = doc(collection(db, "messages"));

  let attachments: MessageAttachment[] = [];
  if (files.length > 0) {
    attachments = await uploadMessageAttachments(
      agencyId,
      input.clientId,
      messageRef.id,
      files,
      onUploadProgress
    );
  }

  await setDoc(messageRef, {
    agencyId,
    clientId: input.clientId,
    senderId: sender.uid,
    senderType,
    senderName: sender.name,
    senderAvatarUrl: sender.avatarUrl ?? null,
    content: input.content,
    attachments,
    createdAt: serverTimestamp(),
  });

  return {
    uid: messageRef.id,
    clientUid: input.clientId,
    sender: {
      uid: sender.uid,
      name: sender.name,
      avatarUrl: sender.avatarUrl ?? undefined,
      type: senderType,
    },
    content: input.content,
    attachments,
    createdAt: new Date(),
  };
}