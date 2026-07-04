// lib/mock/client-mutations.ts
//
// Temporary mock mutation layer. Replace the body of `updateClient` with a
// real Firestore write, e.g.:
//
//   await updateDoc(doc(db, "agencyClients", clientUid), {
//     clientName: input.name,
//     company: input.company ?? "",
//     phone: input.phone ?? "",
//     notes: input.notes ?? "",
//     updatedAt: serverTimestamp(),
//     // address/website/timezone/industry/tags aren't part of
//     // AgencyClientDocument yet — either extend that schema or persist
//     // them in a linked sub-document (e.g. agencyClients/{id}/profile).
//   });
//
// Keep the input/return shape identical so EditClientDialog doesn't need
// to change when this is wired to Firestore.

import type { Client, UpdateClientInput } from "../types/clients";

/**
 * Updates a client's editable fields and returns the merged result.
 * `current` is the client as currently held in memory (from
 * getClientProfile) — the real implementation would instead re-read the
 * doc after the write, but merging locally keeps this stub honest about
 * what actually changed.
 */
export async function updateClient(
  current: Client,
  input: UpdateClientInput
): Promise<Client> {
  // Simulates network latency so the dialog's saving state is visible.
  await new Promise((resolve) => setTimeout(resolve, 400));

  return {
    ...current,
    ...input,
  };
}
