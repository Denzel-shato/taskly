// lib/client-mutations.ts
//
// Real Firestore write. Writes every field UpdateClientInput exposes,
// including the profile-extension fields (address/website/timezone/
// industry/tags) now that AgencyClientDocument declares them.

import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import type { Client, UpdateClientInput } from "../types/client";

export async function updateClient(
  current: Client,
  input: UpdateClientInput
): Promise<Client> {
  await updateDoc(doc(db, "agencyClients", current.uid), {
    clientName: input.name ?? current.name,
    company: input.company ?? "",
    phone: input.phone ?? "",
    notes: input.notes ?? "",
    address: input.address ?? "",
    website: input.website ?? "",
    timezone: input.timezone ?? "",
    industry: input.industry ?? "",
    tags: input.tags ?? [],
    updatedAt: serverTimestamp(),
  });

  return {
    ...current,
    ...input,
  };
}
