// app/dashboard/documents/lib/get-all-attachments.ts
//
// Flattens every attachment across every client's message thread into
// one list, for the agency-wide Documents view.
//
// There's no `hasAttachments` field on message docs (see
// message-mutations.ts), so this can't filter at the query level — it
// pulls every message for the agency via a single equality filter
// (agencyId ==) and filters/sorts client-side. Deliberately no
// `orderBy("createdAt")` alongside the `where` — same "client-side
// sorting to avoid composite indexes" call already made on the Clients
// page. Fine at current volumes; if the messages collection grows large
// enough that pulling every message becomes expensive, a denormalized
// `hasAttachments: boolean` field (set at write time in
// message-mutations.ts) would let this filter server-side instead.
//
// Client names aren't stored on the message doc, so they're resolved via
// one agencyClients query scoped to this agency, built into a
// uid -> name map, rather than a lookup per message.

import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type { DocumentAttachment } from "../types";

interface MessageAttachmentRaw {
  name: string;
  url: string;
  contentType: string;
  sizeBytes: number;
}

interface MessageDocRaw {
  agencyId: string;
  clientId: string;
  senderName: string;
  attachments?: MessageAttachmentRaw[];
  createdAt: Timestamp | null;
}

interface AgencyClientDocRaw {
  clientName: string;
}

export async function getAllAttachments(
  agencyId: string
): Promise<DocumentAttachment[]> {
  const [messagesSnap, clientsSnap] = await Promise.all([
    getDocs(
      query(collection(db, "messages"), where("agencyId", "==", agencyId))
    ),
    getDocs(
      query(collection(db, "agencyClients"), where("agencyId", "==", agencyId))
    ),
  ]);

  const clientNames = new Map<string, string>();
  clientsSnap.docs.forEach((d) => {
    const c = d.data() as AgencyClientDocRaw;
    clientNames.set(d.id, c.clientName || "Unknown client");
  });

  const attachments: DocumentAttachment[] = [];

  messagesSnap.docs.forEach((messageDoc) => {
    const m = messageDoc.data() as MessageDocRaw;
    if (!m.attachments || m.attachments.length === 0) return;

    m.attachments.forEach((att, index) => {
      attachments.push({
        id: `${messageDoc.id}-${index}`,
        messageId: messageDoc.id,
        clientUid: m.clientId,
        clientName: clientNames.get(m.clientId) || "Unknown client",
        senderName: m.senderName,
        name: att.name,
        url: att.url,
        contentType: att.contentType,
        sizeBytes: att.sizeBytes,
        createdAt: m.createdAt ? m.createdAt.toDate() : new Date(),
      });
    });
  });

  attachments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return attachments;
}
