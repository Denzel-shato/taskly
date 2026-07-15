// app/dashboard/projects/[projectsUid]/lib/update-project-team.ts
//
// Kept as its own write path rather than folded into updateProject(),
// even though UpdateProjectInput.assignedTeam is now correctly typed as
// ProjectTeamMember[] (the denormalized {userId, name, avatarUrl}
// snapshot ProjectDocument actually stores — see types/project.ts). The
// split just isolates team-array mutations from the other editable
// fields; merge them into updateProject() if you'd rather have one write
// path.
//
// Until the employee invite + role system exists there's no real user
// directory to assign from, so ProjectTeamCard only supports adding a
// manually-typed name (userId is a generated placeholder). Swap this out
// once real team members exist.

import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type { ProjectTeamMember } from "../../../clients/[clientsUid]/types/project";

export async function updateProjectTeam(
  projectUid: string,
  assignedTeam: ProjectTeamMember[]
): Promise<void> {
  await updateDoc(doc(db, "projects", projectUid), {
    assignedTeam,
    updatedAt: serverTimestamp(),
  });
}
