// lib/message-listeners.ts
//
// The one place in this route that uses a live onSnapshot listener
// instead of a one-shot fetch — everything else (client/projects/
// invoices/notes) is a single getDocs call because it doesn't need to
// update in real time. Chat does.
//
// Returns an unsubscribe function — the caller MUST call it on cleanup
// (component unmount / dialog close) or the listener leaks and keeps
// billing reads forever. This is exactly the kind of thing worth
// auditing for once the whole app is built.

import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import { mapMessageDoc } from "./firestore-mappers";
import type { MessageDocument } from "../types/message";
import type { ClientMessage } from "../types/client";

export function subscribeToMessages(
  clientUid: string,
  onUpdate: (messages: ClientMessage[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, "messages"),
    where("clientId", "==", clientUid),
    orderBy("createdAt", "asc")
  );

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs.map((d) =>
        mapMessageDoc(d.id, d.data() as MessageDocument)
      );
      onUpdate(messages);
    },
    (error) => {
      // Surface the real Firestore error code/message in the console —
      // callers only show the user a friendly string, so without this
      // the actual cause (permission-denied, failed-precondition/missing
      // index, etc.) is invisible when debugging.
      console.error("subscribeToMessages error:", error.code, error.message);
      onError?.(error);
    }
  );

  return unsubscribe;
}
