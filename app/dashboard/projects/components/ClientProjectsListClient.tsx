"use client";

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getMyProjectsList } from "../lib/get-my-projects-list";
import { getMyClientRelationships } from "../../clients/[clientsUid]/lib/get-my-client-relationship";
import type { ProjectListItem } from "../../clients/[clientsUid]/types/project";
import { ClientProjectsWorkspace } from "./ClientProjectsWorkspace";

function ClientProjectsLoading() {
  return (
    <div className="taskly-client-projects-page" aria-label="Loading projects">
      <div className="taskly-client-skeleton taskly-client-skeleton--heading" />
      <div className="taskly-client-project-summary">
        {[1, 2, 3].map(item => <div key={item} className="taskly-client-skeleton taskly-client-skeleton--metric" />)}
      </div>
      <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
    </div>
  );
}

function ClientProjectsMessage({ title, message }: { title: string; message: string }) {
  return (
    <div className="taskly-client-projects-page">
      <header className="taskly-client-page-heading">
        <div><p className="taskly-eyebrow">Your work · Projects</p><h1>Projects</h1></div>
      </header>
      <section className="taskly-client-project-empty">
        <strong>{title}</strong>
        <p>{message}</p>
      </section>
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
        return getMyProjectsList(relationship.relationshipUid, relationship.clientName).then((result) => {
          if (cancelled) return;
          setProjects(result);
          setLoading(false);
        });
      })
      .catch((err) => {
        console.error("[ClientProjectsListClient] failed to load projects:", err);
        if (cancelled) return;
        setError("Couldn't load your projects. Please try again.");
        setLoading(false);
      });

    return () => { cancelled = true; };
  }, [profile?.uid]);

  if (loading || !profile) return <ClientProjectsLoading />;
  if (error) return <ClientProjectsMessage title="We couldn’t load your projects." message={error} />;
  if (noRelationship) return <ClientProjectsMessage title="You’re not connected to an agency yet." message="Once an agency connects your account, shared projects will appear here." />;

  return <ClientProjectsWorkspace projects={projects} />;
}
