// app/dashboard/projects/lib/get-projects-list.ts
//
// Fetches every project across the agency, with each row's client name
// denormalized in via a single batched read of the distinct clientIds
// involved — not a lookup per project row.
//
// agencyId === the signed-in user's uid (per your setup — no separate
// agencyId field to look up). Client-side fetch for the same reason as
// the client profile page: a Server Component can't carry the browser's
// Firebase Auth session, so this must run where the real session exists.

import {
  collection,
  query,
  where,
  getDocs,
  documentId,
} from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import type {
  ProjectDocument,
  ProjectListItem,
} from "../../clients/[clientsUid]/types/project";
import type { AgencyClientDocument } from "../../clients/[clientsUid]/types/agency-client";
import { mapProjectDoc } from "../../clients/[clientsUid]/lib/firestore-mappers";

export async function getProjectsList(
  agencyId: string
): Promise<ProjectListItem[]> {
  const projectsSnap = await getDocs(
    query(collection(db, "projects"), where("agencyId", "==", agencyId))
  );

  const projects = projectsSnap.docs.map((d) =>
    mapProjectDoc(d.id, d.data() as ProjectDocument)
  );
  if (projects.length === 0) return [];

  // Batch-fetch client names for every distinct clientUid involved.
  // Firestore's `in` operator caps at 30 values per query — chunk if an
  // agency ever has more than 30 clients with active projects at once.
  const clientUids = Array.from(new Set(projects.map((p) => p.clientUid)));
  const clientNameByUid = new Map<string, string>();

  for (let i = 0; i < clientUids.length; i += 30) {
    const chunk = clientUids.slice(i, i + 30);
    const clientsSnap = await getDocs(
      query(collection(db, "agencyClients"), where(documentId(), "in", chunk))
    );
    clientsSnap.docs.forEach((d) => {
      const data = d.data() as AgencyClientDocument;
      clientNameByUid.set(d.id, data.clientName);
    });
  }

  return projects.map((project) => ({
    uid: project.uid,
    clientUid: project.clientUid,
    clientName: clientNameByUid.get(project.clientUid) ?? "Unknown client",
    name: project.name,
    status: project.status,
    priority: project.priority,
    progress: project.progress,
    dueDate: project.dueDate,
    assignedTeam: project.assignedTeam,
    createdAt: project.createdAt,
  }));
}
