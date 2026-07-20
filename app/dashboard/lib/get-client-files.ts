// lib/get-client-files.ts
//
// There's no dedicated files/attachments collection — anything shared
// with a client lives as an `attachments` array on a `messages` doc (see
// message-mutations.ts). This walks the most recent messages for a
// client and flattens any attachments into the ClientFile shape
// ClientSidebar already expects, so "Recent Files" reflects what's
// actually been shared in chat instead of empty mock data.
//
// MESSAGES_TO_SCAN bounds the read: most messages have zero attachments,
// so scanning a fixed window of recent messages (rather than the whole
// thread) keeps this a single bounded query even as a conversation grows.

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import type { MessageDocument } from "../types/message";
import type { ClientFile } from "../types/client";

const MESSAGES_TO_SCAN = 50;
const MAX_FILES = 8;

export async function getRecentClientFiles(
  clientUid: string
): Promise<ClientFile[]> {
  const q = query(
    collection(db, "messages"),
    where("clientId", "==", clientUid),
    orderBy("createdAt", "desc"),
    limit(MESSAGES_TO_SCAN)
  );

  const snap = await getDocs(q);
  const files: ClientFile[] = [];

  for (const docSnap of snap.docs) {
    const data = docSnap.data() as MessageDocument;
    const attachments = data.attachments ?? [];
    if (attachments.length === 0) continue;

    const uploadedAt = data.createdAt ? data.createdAt.toDate() : new Date();

    for (let i = 0; i < attachments.length; i += 1) {
      files.push({
        uid: `${docSnap.id}-${i}`,
        clientUid,
        name: attachments[i].name,
        url: attachments[i].url,
        sizeBytes: attachments[i].sizeBytes,
        uploadedAt,
      });
      if (files.length >= MAX_FILES) return files;
    }
  }

  return files;
}
