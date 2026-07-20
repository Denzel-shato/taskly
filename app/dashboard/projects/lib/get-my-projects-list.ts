// app/dashboard/projects/lib/get-my-projects-list.ts
//
// Client-account counterpart to get-projects-list.ts. That file queries
// `where("agencyId", "==", <signed-in uid>)` — correct for an agency
// owner, meaningless for a client (a client's uid was never written as
// an agencyId anywhere). A client's projects are found by clientId
// instead — the agencyClients relationship doc id resolved via
// getMyClientRelationships() in dashboard/lib/get-my-client-relationship.ts.
//
// No client-name batch join needed here (unlike get-projects-list.ts) —
// the caller already knows their own name from the relationship they
// resolved to get here.

import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";
import { mapProjectDoc } from "../../clients/[clientsUid]/lib/firestore-mappers";
import type {
  ProjectDocument,
  ProjectListItem,
} from "../../clients/[clientsUid]/types/project";

export async function getMyProjectsList(
  relationshipUid: string,
  clientName: string
): Promise<ProjectListItem[]> {
  const snap = await getDocs(
    query(collection(db, "projects"), where("clientId", "==", relationshipUid))
  );

  return snap.docs.map((d) => {
    const project = mapProjectDoc(d.id, d.data() as ProjectDocument);
    return {
      uid: project.uid,
      clientUid: project.clientUid,
      clientName,
      name: project.name,
      status: project.status,
      priority: project.priority,
      progress: project.progress,
      dueDate: project.dueDate,
      assignedTeam: project.assignedTeam,
      createdAt: project.createdAt,
    };
  });
}
