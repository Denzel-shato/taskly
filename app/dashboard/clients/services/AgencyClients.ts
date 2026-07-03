import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type FirestoreError,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import { getInitials, formatDate } from "../utils/Clientformatters";
import type {
  AgencyClientDocument,
  AuthenticatedUserLike,
  CreateAgencyClientInput,
  UpdateAgencyClientInput,
} from "../types/Agencyclient";
import type { Client } from "@/app/dashboard/clients/types/client";

const AGENCY_CLIENTS_COLLECTION = "agencyClients";
const USERS_COLLECTION = "users";

/** Normalizes an email for consistent matching (Firebase Auth emails are already lowercase). */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Looks up a user's uid by email in the `users` collection.
 * Returns null if no account exists yet — the relationship should stay pending.
 */
async function findUserIdByEmail(email: string): Promise<string | null> {
  const usersQuery = query(
    collection(db, USERS_COLLECTION),
    where("email", "==", email),
  );
  const snapshot = await getDocs(usersQuery);
  if (snapshot.empty) return null;
  return snapshot.docs[0].id;
}

/** Maps a raw `agencyClients` document to the `Client` shape the existing UI components expect. */
function mapAgencyClientDocToClient(
  id: string,
  data: AgencyClientDocument,
): Client {
  return {
    id,
    name: data.clientName,
    initials: getInitials(data.clientName),
    company: data.company || "",
    email: data.clientEmail || "",
    phone: data.phone || "",
    status: data.status,
    activeProjects: data.activeProjects,
    revenue: data.revenue,
    lastContact: formatDate(data.updatedAt ?? data.createdAt),
    joinedDate: formatDate(data.createdAt),
    createdAt: data.createdAt || undefined,
  };
}

/** Shared sort: newest relationship first, done client-side to avoid a composite index for agencyId + createdAt. */
function sortByCreatedAtDesc(
  docs: { id: string; data: AgencyClientDocument }[],
): { id: string; data: AgencyClientDocument }[] {
  return [...docs].sort((a, b) => {
    const aMillis = a.data.createdAt?.toMillis() ?? 0;
    const bMillis = b.data.createdAt?.toMillis() ?? 0;
    return bMillis - aMillis;
  });
}

/**
 * Creates a new agency-client relationship.
 * If a `users` account already exists for the given email, the relationship is
 * linked and activated immediately. Otherwise it's created as pending, and will
 * be auto-activated later by `activatePendingRelationships` when that user signs up/logs in.
 * Throws on failure so callers can surface an error toast.
 */
export async function createAgencyClientRelationship(
  agencyId: string,
  input: CreateAgencyClientInput,
): Promise<string> {
  const clientEmail = normalizeEmail(input.email);
  const clientName = input.name.trim();

  const matchedUserId = await findUserIdByEmail(clientEmail);
  const isActive = matchedUserId !== null;

  const docRef = await addDoc(collection(db, AGENCY_CLIENTS_COLLECTION), {
    agencyId,
    clientUserId: matchedUserId,
    clientEmail,
    clientName,
    company: input.company?.trim() ?? "",
    phone: input.phone?.trim() ?? "",
    notes: input.notes?.trim() ?? "",
    revenue: 0,
    activeProjects: 0,
    status: isActive ? "active" : "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    activatedAt: isActive ? serverTimestamp() : null,
  });

  return docRef.id;
}

/**
 * Reusable auto-activation helper. Call this after login, after signup, or on
 * app initialization (e.g. inside an onAuthStateChanged listener) — it's a no-op
 * if there's nothing pending, so it's safe to call unconditionally.
 *
 * Finds every relationship where clientEmail == user.email && status == "pending"
 * and links/activates it to the now-authenticated user.
 *
 * NOTE: this query filters on two fields (clientEmail + status), so Firestore
 * requires a composite index. On first run, the console error will include a
 * direct link to create it — or add it manually in Firestore > Indexes.
 *
 * Errors are logged, not thrown — a failure here shouldn't block sign-in.
 */
export async function activatePendingRelationships(
  user: AuthenticatedUserLike,
): Promise<void> {
  if (!user.email) return;
  const email = normalizeEmail(user.email);

  try {
    const pendingQuery = query(
      collection(db, AGENCY_CLIENTS_COLLECTION),
      where("clientEmail", "==", email),
      where("status", "==", "pending"),
    );
    const snapshot = await getDocs(pendingQuery);
    if (snapshot.empty) return;

    const batch = writeBatch(db);
    snapshot.docs.forEach((docSnap) => {
      batch.update(docSnap.ref, {
        clientUserId: user.uid,
        status: "active",
        activatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    console.error("Failed to activate pending client relationships:", error);
  }
}

/**
 * One-time fetch of all relationships owned by `agencyId`, newest first.
 * Prefer `subscribeToAgencyClients` for UI that should stay live.
 */
export async function getAgencyClients(agencyId: string): Promise<Client[]> {
  const clientsQuery = query(
    collection(db, AGENCY_CLIENTS_COLLECTION),
    where("agencyId", "==", agencyId),
  );
  const snapshot = await getDocs(clientsQuery);
  const docs = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    data: docSnap.data() as AgencyClientDocument,
  }));
  return sortByCreatedAtDesc(docs).map(({ id, data }) =>
    mapAgencyClientDocToClient(id, data),
  );
}

/**
 * Subscribes to real-time updates for all relationships owned by `agencyId`.
 * Returns an unsubscribe function.
 */
export function subscribeToAgencyClients(
  agencyId: string,
  onChange: (clients: Client[]) => void,
  onError: (error: FirestoreError) => void,
): () => void {
  const clientsQuery = query(
    collection(db, AGENCY_CLIENTS_COLLECTION),
    where("agencyId", "==", agencyId),
  );

  return onSnapshot(
    clientsQuery,
    (snapshot) => {
      const docs = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        data: docSnap.data() as AgencyClientDocument,
      }));
      onChange(
        sortByCreatedAtDesc(docs).map(({ id, data }) =>
          mapAgencyClientDocToClient(id, data),
        ),
      );
    },
    onError,
  );
}

/**
 * Updates the editable fields of a relationship (name, company, phone, notes).
 * Status and linking fields are system-managed and intentionally not editable here.
 */
export async function updateAgencyClient(
  relationshipId: string,
  updates: UpdateAgencyClientInput,
): Promise<void> {
  await updateDoc(doc(db, AGENCY_CLIENTS_COLLECTION, relationshipId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

/** Deletes a relationship outright. */
export async function deleteAgencyClient(
  relationshipId: string,
): Promise<void> {
  await deleteDoc(doc(db, AGENCY_CLIENTS_COLLECTION, relationshipId));
}
