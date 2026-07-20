// lib/agency-mutations.ts
//
// Writes to users/{agencyId} — the same doc your Zustand authStore reads
// profile.fullName from, not a separate agencies collection. "name" is
// written to the fullName field specifically.
//
// email is deliberately NOT part of this input — not editable yet.
//
// Only fields actually present in `input` get written — previously this
// defaulted missing address/website to empty strings, which was harmless
// for agencies (who always had those fields) but would clutter a
// client's doc with blank fields it never needs, now that both account
// types share this same mutation.
//
// setDoc with merge rather than updateDoc — this doc definitely already
// exists (it's the account doc), but merge still matters so this write
// never touches unrelated fields (role, email, accountType, createdAt,
// etc.) that this Settings page has no business touching.

import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/app/lib/firebase/client";
import type { AgencyBranding } from "../../clients/[clientsUid]/types/agency";

export interface UpdateAgencyBrandingInput {
  name: string;
  address?: string;
  phone?: string;
  website?: string;
}

async function uploadAgencyLogo(agencyId: string, file: File): Promise<string> {
  const path = `users/${agencyId}/logo/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  const task = uploadBytesResumable(storageRef, file);

  await new Promise<void>((resolve, reject) => {
    task.on("state_changed", undefined, reject, () => resolve());
  });

  return getDownloadURL(task.snapshot.ref);
}

/**
 * `currentLogoUrl` is the logo/avatar already on file before this save —
 * passed through when no new file is uploaded, so the returned object
 * doesn't incorrectly report the image as cleared just because this
 * particular save didn't touch it.
 */
export async function updateAgencyBranding(
  agencyId: string,
  input: UpdateAgencyBrandingInput,
  logoFile?: File,
  currentLogoUrl?: string
): Promise<AgencyBranding> {
  let logoUrl = currentLogoUrl;
  if (logoFile) {
    logoUrl = await uploadAgencyLogo(agencyId, logoFile);
  }

  const patch: Record<string, unknown> = {
    fullName: input.name,
    updatedAt: serverTimestamp(),
  };
  if (input.address !== undefined) patch.address = input.address;
  if (input.phone !== undefined) patch.phone = input.phone;
  if (input.website !== undefined) patch.website = input.website;
  if (logoUrl) patch.logoUrl = logoUrl;

  await setDoc(doc(db, "users", agencyId), patch, { merge: true });

  return {
    name: input.name,
    logoUrl,
    address: input.address,
    phone: input.phone,
    website: input.website,
  };
}
