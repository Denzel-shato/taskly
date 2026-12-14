"use client";

// app/dashboard/projects/components/ProjectsListClient.tsx

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { ProjectsSummaryCards } from "./ProjectsSummaryCards";
import { ProjectsTable } from "./ProjectsTable";
import { getProjectsList } from "../lib/get-projects-list";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { ProjectListItem } from "../../clients/[clientsUid]/types/project";

function ProjectsListSkeleton() {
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

export function ProjectsListClient() {
  const profile = useAuthstore((state) => state.profile);

  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);

    getProjectsList(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setProjects(result);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[ProjectsListClient] getProjectsList failed:", err);
        if (cancelled) return;
        setError("Couldn't load projects. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  if (loading) {
    return (
      <div className="taskly-agency-list-page taskly-agency-projects mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="taskly-agency-list-header"><div><p className="taskly-eyebrow">Delivery</p><h1>Projects</h1><p>See what is moving, what is complete and what needs attention.</p></div></header>
        <ProjectsListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="taskly-agency-list-page taskly-agency-projects mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="taskly-agency-list-page taskly-agency-projects mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="taskly-agency-list-header"><div><p className="taskly-eyebrow">Delivery</p><h1>Projects</h1><p>See what is moving, what is complete and what needs attention.</p></div></header>
      <ProjectsSummaryCards projects={projects} />
      <ProjectsTable projects={projects} />
    </div>
  );
}
