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
import type {
  Client,
  NewClientInput,
} from "../types/client";
import { AgencyClientDocument } from "../types/Agencyclient";

// Was pointed at a "clients" collection that doesn't exist anywhere in the
// app or the rules — every read/write here fell through to Firestore's
// default-deny catch-all. The real collection is `agencyClients`, keyed by
// agencyId (not ownerId), with a different document shape (AgencyClientDocument).
const AGENCY_CLIENTS_COLLECTION = "agencyClients";

/** Derive up-to-2-letter initials from a client's name. */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Format a Firestore Timestamp as e.g. "Jan 12, 2024". Null (pending server write) reads as "Just now". */
function formatDate(timestamp: AgencyClientDocument["createdAt"]): string {
  if (!timestamp) return "Just now";
  return timestamp.toDate().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Maps a raw agencyClients document to the UI-facing `Client` shape.
 * Deliberately separate from mapAgencyClientDoc (used by get-client-profile.ts)
 * — that one returns the richer profile shape (uid, userId, activatedAt as
 * Date); this one keeps producing the display-ready shape ClientTable/
 * ClientStats already expect (initials, lastContact, joinedDate), just
 * sourced from the correct collection now.
 */
export function mapDocToClient(id: string, data: AgencyClientDocument): Client {
  return {
    id,
    name: data.clientName,
    initials: getInitials(data.clientName),
    company: data.company || "",
    email: data.clientEmail || "",
    phone: data.phone || "",
    status: data.status,
    activeProjects: data.activeProjects ?? 0,
    revenue: data.revenue ?? 0,
    lastContact: formatDate(data.updatedAt ?? data.createdAt),
    joinedDate: formatDate(data.createdAt),
  };
}

/**
 * Subscribes to real-time updates for all clients belonging to `agencyId`.
 * Returns an unsubscribe function. Sorting (newest first) is done client-side
 * to avoid requiring a Firestore composite index for agencyId + createdAt.
 */
export function subscribeToClients(
  agencyId: string,
  onChange: (clients: Client[]) => void,
  onError: (error: FirestoreError) => void
): () => void {
  const clientsQuery = query(
    collection(db, AGENCY_CLIENTS_COLLECTION),
    where("agencyId", "==", agencyId)
  );

  return onSnapshot(
    clientsQuery,
    (snapshot) => {
      const clients = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          data: docSnap.data() as AgencyClientDocument,
        }))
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
 * Creates a new agencyClients document, owned by `agencyId`. The client
 * hasn't signed up yet at this point (no auth uid to key the doc by), so
 * status starts "pending" and clientUserId stays null until the client
 * self-activates via matching email (see rules: activatePendingRelationships).
 *
 * Throws on failure so callers can surface an error toast.
 */
export async function addClient(
  agencyId: string,
  input: NewClientInput
): Promise<string> {
  const docRef = await addDoc(collection(db, AGENCY_CLIENTS_COLLECTION), {
    agencyId,
    clientUserId: null,
    clientName: input.name.trim(),
    clientEmail: input.email?.trim() ?? "",
    company: input.company?.trim() ?? "",
    phone: input.phone?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
    ...(input.address?.trim() ? { address: input.address.trim() } : {}),
    revenue: 0,
    activeProjects: 0,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    activatedAt: null,
  });

  return docRef.id;
}
