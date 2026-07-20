"use client";

// app/dashboard/projects/components/ProjectsRouteClient.tsx
//
// Same branching pattern as MessagesRouteClient.tsx: agency sees the
// existing full list (ProjectsListClient, unchanged), client sees only
// their own projects (ClientProjectsListClient).

import { useAuthstore } from "@/app/lib/store/authStore";
import { ProjectsListClient } from "./ProjectsListClient";
import { ClientProjectsListClient } from "./ClientProjectsListClient";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";

export function ProjectsRouteClient() {
  const profile = useAuthstore((state) => state.profile);

  if (!profile) {
    return (
      <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (profile.accountType === "client") {
    return <ClientProjectsListClient />;
  }

  return <ProjectsListClient />;
}
