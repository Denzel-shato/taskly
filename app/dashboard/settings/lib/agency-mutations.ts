// lib/agency-mutations.ts
//
// setDoc with merge rather than updateDoc — agencies/{agencyId} may not
// exist yet for an agency that predates this Settings page, and
// updateDoc throws on a missing doc while setDoc(..., {merge:true})
// creates it transparently.
//
// Logo upload follows the same Storage pattern as message attachments:
// upload first, then save the resulting download URL.

import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import  {db , storage} from "@/app/lib/firebase/client";
import type { AgencyDocument, AgencyBranding } from "../../clients/[clientsUid]/types/agency";

export interface UpdateAgencyBrandingInput {
  name: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
}

async function uploadAgencyLogo(agencyId: string, file: File): Promise<string> {
  const path = `agencies/${agencyId}/logo/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  const task = uploadBytesResumable(storageRef, file);

  await new Promise<void>((resolve, reject) => {
    task.on("state_changed", undefined, reject, () => resolve());
  });

  return getDownloadURL(task.snapshot.ref);
}

/**
 * `currentLogoUrl` is the logo already on file before this save — passed
 * through when no new file is uploaded, so the returned object doesn't
 * incorrectly report the logo as cleared just because this particular
 * save didn't touch it.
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

  const patch: Partial<AgencyDocument> & { updatedAt: unknown } = {
    name: input.name,
    address: input.address ?? "",
    email: input.email ?? "",
    phone: input.phone ?? "",
    website: input.website ?? "",
    updatedAt: serverTimestamp(),
  };
  if (logoUrl) {
    patch.logoUrl = logoUrl;
  }

  await setDoc(doc(db, "agencies", agencyId), patch, { merge: true });

  return {
    name: input.name,
    logoUrl,
    address: input.address,
    email: input.email,
    phone: input.phone,
    website: input.website,
  };
}
