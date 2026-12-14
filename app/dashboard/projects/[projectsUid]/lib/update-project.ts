// app/dashboard/projects/[projectsUid]/lib/update-project.ts
//
// Writes for the project detail page's editable fields (status, priority,
// progress, dueDate, assignedTeam). No permission check yet — per your
// notes, permissions on /dashboard/projects are stubbed until the
// employee invite + role system ships, so any signed-in agency owner
// can edit for now.

import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type { UpdateProjectInput } from "../../../clients/[clientsUid]/types/project";

export async function updateProject(
  projectUid: string,
  input: UpdateProjectInput
): Promise<void> {
  // `any` here, not `unknown` — Firestore's updateDoc() expects UpdateData<T>,
  // which requires each field to be assignable to `FieldValue | Partial<...>`.
  // `unknown` fails that check even though the actual values (strings,
  // numbers, a Date, serverTimestamp()'s FieldValue) are all fine at
  // runtime. This object is built field-by-field rather than as one
  // static literal, so `any` is the pragmatic way through — TypeScript
  // can't otherwise express "a mix of known fields + a FieldValue".
  const projectRef = doc(db, "projects", projectUid);
  const updates: Record<string, any> = {
    ...input,
    updatedAt: serverTimestamp(),
  };

  // completedAt is a one-way flip, same pattern as activatedAt on
  // AgencyClientDocument — only stamped the moment status becomes
  // "completed", never cleared automatically if status changes again.
  if (input.status === "completed") {
    const existing = await getDoc(projectRef);
    if (existing.exists() && existing.data().completedAt == null) {
      updates.completedAt = serverTimestamp();
    }
  }

  if (input.dueDate !== undefined) {
    // Firestore's client SDK coerces a JS Date into a Timestamp on write.
    updates.dueDate = input.dueDate;
  }

  await updateDoc(projectRef, updates);
}
