import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  type FirestoreError,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client"; 
import type { Client, ClientDocument, NewClientInput } from "../types/client";

const CLIENTS_COLLECTION = "clients";

/** Derive up-to-2-letter initials from a client's name. */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Format a Firestore Timestamp as e.g. "Jan 12, 2024". Null (pending server write) reads as "Just now". */
function formatDate(timestamp: ClientDocument["createdAt"]): string {
  if (!timestamp) return "Just now";
  return timestamp.toDate().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Maps a raw Firestore client document to the `Client` shape the UI components expect. */
export function mapDocToClient(id: string, data: ClientDocument): Client {
  return {
    id,
    name: data.name,
    initials: getInitials(data.name),
    company: data.company || "",
    email: data.email || "",
    phone: data.phone || "",
    status: data.status,
    // Not tracked yet — wired up here so ClientTable/ClientStats need no changes later.
    activeProjects: 0,
    revenue: 0,
    lastContact: formatDate(data.updatedAt ?? data.createdAt),
    joinedDate: formatDate(data.createdAt),
  };
}

/**
 * Subscribes to real-time updates for all clients owned by `ownerId`.
 * Returns an unsubscribe function. Sorting (newest first) is done client-side
 * to avoid requiring a Firestore composite index for ownerId + createdAt.
 */
export function subscribeToClients(
  ownerId: string,
  onChange: (clients: Client[]) => void,
  onError: (error: FirestoreError) => void
): () => void {
  const clientsQuery = query(collection(db, CLIENTS_COLLECTION), where("ownerId", "==", ownerId));

  return onSnapshot(
    clientsQuery,
    (snapshot) => {
      const clients = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, data: docSnap.data() as ClientDocument }))
        .sort((a, b) => {
          const aMillis = a.data.createdAt?.toMillis() ?? 0;
          const bMillis = b.data.createdAt?.toMillis() ?? 0;
          return bMillis - aMillis;
        })
        .map(({ id, data }) => mapDocToClient(id, data));
      onChange(clients);
    },
    onError
  );
}

/**
 * Creates a new client document in Firestore, owned by `ownerId`.
 * Throws on failure so callers can surface an error toast.
 */
export async function addClient(ownerId: string, input: NewClientInput): Promise<string> {
  const docRef = await addDoc(collection(db, CLIENTS_COLLECTION), {
    ownerId,
    name: input.name.trim(),
    company: input.company?.trim() ?? "",
    email: input.email?.trim() ?? "",
    phone: input.phone?.trim() ?? "",
    address: input.address?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
    status: input.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    revenue: 0, // Not tracked yet — wired up here so ClientTable/ClientStats need no changes later.
  });

  return docRef.id;
}