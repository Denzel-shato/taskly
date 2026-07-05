// lib/mock/project-mutations.ts
//
// Temporary mock mutation layer. Replace the body of `createProject` with
// a real Firestore write, e.g.:
//
//   const ref = await addDoc(collection(db, "projects"), {
//     agencyId,
//     clientId: input.clientId,
//     name: input.name,
//     description: input.description ?? "",
//     status: "upcoming",
//     priority: input.priority ?? "medium",
//     progress: 0,
//     assignedTeam: resolvedTeam, // denormalized snapshot, resolved below
//     archived: false,
//     dueDate: input.dueDate ? Timestamp.fromDate(input.dueDate) : null,
//     createdAt: serverTimestamp(),
//     updatedAt: serverTimestamp(),
//     completedAt: null,
//   });
//
// Team member resolution (userId -> {uid, name, avatarUrl} snapshot) would
// come from a real members/agencyMembers lookup instead of MOCK_TEAM_DIRECTORY.

import { MOCK_TEAM_DIRECTORY } from "./team-directory";
import type { CreateProjectInput } from "../types/project";
import type { ClientProject } from "../types/client";

let mockProjectCounter = 100;

export async function createProject(
  input: CreateProjectInput
): Promise<ClientProject> {
  // Simulates network latency so the dialog's saving state is visible.
  await new Promise((resolve) => setTimeout(resolve, 400));

  const assignedTeam = (input.assignedTeam ?? [])
    .map((userId) => MOCK_TEAM_DIRECTORY.find((m) => m.uid === userId))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  mockProjectCounter += 1;

  return {
    uid: `proj_${mockProjectCounter}`,
    clientUid: input.clientId,
    name: input.name,
    description: input.description,
    status: "upcoming",
    priority: input.priority ?? "medium",
    progress: 0,
    dueDate: input.dueDate,
    assignedTeam,
    archived: false,
    createdAt: new Date(),
  };
}
