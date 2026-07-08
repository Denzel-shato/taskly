// clientId doubles as the "conversation id" for now — it's a 1:1 agency
// <-> client thread, so there's no separate conversations collection.
// If group threads or multiple agency members having private side-notes
// ever becomes a requirement, that's the point to introduce one.

import type { Timestamp } from "firebase/firestore";

export type MessageSenderType = "agency" | "client";
// "client" is reserved for when a client portal exists — writing this
// field now means no schema change is needed later, even though every
// message today has senderType "agency".

/** A single uploaded file attached to a message. Stored as a plain
 *  array field on the message doc (not a subcollection) — attachment
 *  counts per message are small (MAX_FILES_PER_MESSAGE in ChatView),
 *  so this doesn't need its own query surface. */
export interface MessageAttachment {
  name: string;
  url: string;
  contentType: string;
  sizeBytes: number;
}

export interface MessageDocument {
  agencyId: string;
  clientId: string;

  senderId: string;
  senderType: MessageSenderType;
  senderName: string;
  senderAvatarUrl?: string | null;

  content: string;
  attachments?: MessageAttachment[];

  createdAt: Timestamp | null;
}

export interface CreateMessageInput {
  clientId: string;
  content: string;
}
