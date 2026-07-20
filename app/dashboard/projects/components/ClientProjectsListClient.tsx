"use client";

// app/dashboard/projects/components/ClientProjectsListClient.tsx
//
// Client-account counterpart to ProjectsListClient.tsx. Resolves the
// signed-in client's own agencyClients relationship first (same resolver
// used by MessagesRouteClient), then fetches only their own projects via
// getMyProjectsList(). Reuses ProjectsSummaryCards/ProjectsTable as-is —
// those components only ever displayed/linked, no agency-only actions
// live in them, so the same rendering works for a client's own filtered
// list.

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { ProjectsSummaryCards } from "./ProjectsSummaryCards";
import { ProjectsTable } from "./ProjectsTable";
import { getMyProjectsList } from "../lib/get-my-projects-list";
import { getMyClientRelationships } from "../../clients/[clientsUid]/lib/get-my-client-relationship";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { ProjectListItem } from "../../clients/[clientsUid]/types/project";

function ClientProjectsListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="space-y-2 pt-6">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-12" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="space-y-3 pt-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ClientProjectsListClient() {
  const profile = useAuthstore((state) => state.profile);

  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [noRelationship, setNoRelationship] = useState(false);

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNoRelationship(false);

    getMyClientRelationships(profile.uid)
      .then((relationships) => {
        if (cancelled) return;
        const relationship = relationships[0];
        if (!relationship) {
          setNoRelationship(true);
          setLoading(false);
          return;
        }
        return getMyProjectsList(
          relationship.relationshipUid,
          relationship.clientName
        ).then((result) => {
          if (cancelled) return;
          setProjects(result);
          setLoading(false);
        });
      })
      .catch((err) => {
        console.error(
          "[ClientProjectsListClient] failed to load projects:",
          err
        );
        if (cancelled) return;
        setError("Couldn't load your projects. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Projects
        </h1>
        <ClientProjectsListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (noRelationship) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">
          You&apos;re not connected to an agency yet.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Projects
      </h1>
      <ProjectsSummaryCards projects={projects} />
      <ProjectsTable projects={projects} />
    </div>
  );
}
