// lib/project-mutations.ts
//
// Real Firestore write. Team member resolution (userId -> name/avatar
// snapshot) still comes from MOCK_TEAM_DIRECTORY since there's no real
// members/agencyMembers collection yet — swap that lookup for a real one
// when that collection exists. Everything else is a real addDoc.

import {
  collection,
  addDoc,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase/client";
import { MOCK_TEAM_DIRECTORY } from "./team-directory";
import type { CreateProjectInput } from "../types/project";
import type { ClientProject } from "../types/client";

export async function createProject(
  input: CreateProjectInput,
  agencyId: string
): Promise<ClientProject> {
  const assignedTeam = (input.assignedTeam ?? [])
    .map((userId) => MOCK_TEAM_DIRECTORY.find((m) => m.uid === userId))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
    .map((m) => ({
      userId: m.uid,
      name: m.name,
      avatarUrl: m.avatarUrl ?? null,
    }));

  const docRef = await addDoc(collection(db, "projects"), {
    agencyId,
    clientId: input.clientId,
    name: input.name,
    description: input.description ?? "",
    status: "upcoming",
    priority: input.priority ?? "medium",
    progress: 0,
    assignedTeam,
    archived: false,
    dueDate: input.dueDate ? Timestamp.fromDate(input.dueDate) : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    completedAt: null,
  });

  return {
    uid: docRef.id,
    clientUid: input.clientId,
    name: input.name,
    description: input.description,
    status: "upcoming",
    priority: input.priority ?? "medium",
    progress: 0,
    dueDate: input.dueDate,
    assignedTeam: assignedTeam.map((m) => ({
      uid: m.userId,
      name: m.name,
      avatarUrl: m.avatarUrl ?? undefined,
    })),
    archived: false,
    createdAt: new Date(),
  };
}
