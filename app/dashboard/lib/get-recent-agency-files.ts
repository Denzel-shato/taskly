// app/dashboard/lib/get-recent-agency-files.ts
//
// Agency-wide sibling of getRecentClientFiles (get-client-files.ts) —
// same reasoning (no dedicated files collection, attachments live on
// message docs), just scoped by agencyId across every client's thread
// instead of one clientId. Same bounded-scan approach: most messages
// have zero attachments, so scanning a fixed window of recent messages
// keeps this a single bounded query regardless of how many clients or
// how long any one thread gets.

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type { MessageDocument } from "../clients/[clientsUid]/types/message";

const MESSAGES_TO_SCAN = 100;
const MAX_FILES = 6;

export interface RecentAgencyFile {
  uid: string;
  name: string;
  sizeBytes: number;
  uploadedAt: Date;
}

export async function getRecentAgencyFiles(
  agencyId: string
): Promise<RecentAgencyFile[]> {
  const q = query(
    collection(db, "messages"),
    where("agencyId", "==", agencyId),
    orderBy("createdAt", "desc"),
    limit(MESSAGES_TO_SCAN)
  );

  const snap = await getDocs(q);
  const files: RecentAgencyFile[] = [];

  for (const docSnap of snap.docs) {
    const data = docSnap.data() as MessageDocument;
    const attachments = data.attachments ?? [];
    if (attachments.length === 0) continue;

    const uploadedAt = data.createdAt ? data.createdAt.toDate() : new Date();

    for (let i = 0; i < attachments.length; i += 1) {
      files.push({
        uid: `${docSnap.id}-${i}`,
        name: attachments[i].name,
        sizeBytes: attachments[i].sizeBytes,
        uploadedAt,
      });
      if (files.length >= MAX_FILES) return files;
    }
  }

  return files;
}
