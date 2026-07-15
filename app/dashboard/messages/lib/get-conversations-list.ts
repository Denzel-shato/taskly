// app/dashboard/messages/lib/get-conversations-list.ts
//
// Fetches every client for the agency (so clients with no messages yet
// still appear — see the ConversationSummary comment in
// types/message.ts) and every message for the agency, then joins the
// most recent message per clientId onto its client row. clientId
// doubles as the conversation id (message-mutations.ts), so there's no
// separate conversations collection to query.

import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import {
  mapAgencyClientDoc,
  mapMessageDoc,
} from "../../clients/[clientsUid]/lib/firestore-mappers";
import type { AgencyClientDocument } from "../../clients/[clientsUid]/types/agency-client";
import type {
  MessageDocument,
  ConversationSummary,
} from "../../clients/[clientsUid]/types/message";

export async function getConversationsList(
  agencyId: string
): Promise<ConversationSummary[]> {
  const [clientsSnap, messagesSnap] = await Promise.all([
    getDocs(
      query(collection(db, "agencyClients"), where("agencyId", "==", agencyId))
    ),
    getDocs(
      query(
        collection(db, "messages"),
        where("agencyId", "==", agencyId),
        orderBy("createdAt", "desc")
      )
    ),
  ]);

  const clients = clientsSnap.docs.map((d) =>
    mapAgencyClientDoc(d.id, d.data() as AgencyClientDocument)
  );
  const messages = messagesSnap.docs.map((d) =>
    mapMessageDoc(d.id, d.data() as MessageDocument)
  );

  // Messages are already ordered newest-first, so the first one seen for
  // a given clientUid is its most recent.
  const lastMessageByClient = new Map<string, (typeof messages)[number]>();
  for (const message of messages) {
    if (!lastMessageByClient.has(message.clientUid)) {
      lastMessageByClient.set(message.clientUid, message);
    }
  }

  const conversations: ConversationSummary[] = clients.map((client) => ({
    clientUid: client.uid,
    clientName: client.name,
    clientCompany: client.company,
    lastMessage: lastMessageByClient.get(client.uid),
  }));

  // Clients with a message sort newest-first; clients with none sort
  // after, alphabetically — nothing else to rank them against.
  return conversations.sort((a, b) => {
    if (a.lastMessage && b.lastMessage) {
      return (
        b.lastMessage.createdAt.getTime() - a.lastMessage.createdAt.getTime()
      );
    }
    if (a.lastMessage) return -1;
    if (b.lastMessage) return 1;
    return a.clientName.localeCompare(b.clientName);
  });
}
