"use client";

// app/dashboard/projects/[projectsUid]/components/ProjectDetailClient.tsx
//
// Mirrors ProjectsListClient's fetch pattern: wait for profile.uid before
// querying (the auth-timing guard — Firestore reads that fire before the
// auth listener resolves silently return empty/permission-denied
// results), track a `cancelled` flag against unmount, .then/.catch.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getProjectProfile } from "../../lib/get-agency-project-profile";
import type { ProjectProfileData } from "../../../clients/[clientsUid]/types/project";
import { Skeleton } from "../../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { ProjectHeader } from "./ProjectHeader";
import { ProjectStatusCard } from "./ProjectStatusCard";
import { ProjectTeamCard } from "./ProjectTeamCard";
import { ProjectCommentsCard } from "./ProjectCommentsCard";
import { ProjectFinancialsCard } from "./ProjectFinancialsCard";
import { ClientProjectDetailView } from "./ClientProjectDetailView";
import { computeFinancials } from "../../../clients/[clientsUid]/lib/derive";
import { sendInvoiceViaChat } from "../../../invoices/[invoicesUid]/lib/send-invoice-via-chat";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";

function ProjectDetailSkeleton({ client }: { client: boolean }) {
  if (client) {
    return (
      <div className="taskly-client-project-detail" aria-label="Loading project">
        <div className="taskly-client-skeleton taskly-client-skeleton--heading" />
        <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
        <div className="taskly-client-project-detail__grid">
          <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
          <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
        </div>
        <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-project-detail mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="space-y-3 pt-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 pt-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProjectDetailMessage({ client, title, message }: { client: boolean; title: string; message: string }) {
  if (client) {
    return (
      <div className="taskly-client-project-detail">
        <section className="taskly-client-panel taskly-client-panel--message">
          <p className="taskly-eyebrow">Project workspace</p>
          <h1>{title}</h1>
          <p>{message}</p>
          <Link href="/dashboard/projects" className="taskly-client-text-link">Return to projects</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-project-detail mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-sm text-danger">{message}</p>
    </div>
  );
}

export function ProjectDetailClient({ projectUid }: { projectUid: string }) {
  const profile = useAuthstore((state) => state.profile);

  const [data, setData] = useState<ProjectProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(() => {
    if (!profile?.uid) return () => {};
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    getProjectProfile(projectUid)
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          setNotFound(true);
        } else {
          setData(result);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("[ProjectDetailClient] getProjectProfile failed:", err);
        if (cancelled) return;
        setError("Couldn't load this project. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, projectUid]);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  if (loading) {
    return <ProjectDetailSkeleton client={profile?.accountType === "client"} />;
  }

  if (notFound) {
    return (
      <ProjectDetailMessage
        client={profile?.accountType === "client"}
        title="This project isn’t available."
        message="It may have been removed, or your account may no longer have access to it."
      />
    );
  }

  if (error || !data) {
    return (
      <ProjectDetailMessage
        client={profile?.accountType === "client"}
        title="We couldn’t load this project."
        message={error ?? "Something went wrong. Please try again."}
      />
    );
  }

  if (profile?.accountType === "client") {
    return <ClientProjectDetailView data={data} />;
  }

  async function handleSendInvoice(invoice: Invoice) {
    if (!profile || !data) return;
    const updated = await sendInvoiceViaChat(
      invoice,
      data.client,
      profile.uid,
      { uid: profile.uid, name: profile.fullName, avatarUrl: null }
    );
    setData((prev) => {
      if (!prev) return prev;
      const invoices = prev.invoices.map((inv) => (inv.uid === updated.uid ? updated : inv));
      return { ...prev, invoices, financials: computeFinancials(invoices) };
    });
  }

  return (
    <div className="taskly-agency-route taskly-agency-project-detail mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <ProjectHeader project={data.project} client={data.client} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ProjectStatusCard
            project={data.project}
            onUpdated={(patch) =>
              setData((prev) =>
                prev ? { ...prev, project: { ...prev.project, ...patch } } : prev
              )
            }
          />
          <ProjectCommentsCard
            projectUid={data.project.uid}
            clientUid={data.client.uid}
            notes={data.notes}
            onNoteAdded={(note) =>
              setData((prev) =>
                prev ? { ...prev, notes: [note, ...prev.notes] } : prev
              )
            }
          />
        </div>

        <div className="space-y-6">
          <ProjectTeamCard
            project={data.project}
            onUpdated={(assignedTeam) =>
              setData((prev) =>
                prev
                  ? { ...prev, project: { ...prev.project, assignedTeam } }
                  : prev
              )
            }
          />
          <ProjectFinancialsCard
            clientUid={data.client.uid}
            projectUid={data.project.uid}
            financials={data.financials}
            invoices={data.invoices}
            onInvoiceCreated={(invoice) =>
              setData((prev) => {
                if (!prev) return prev;
                const invoices = [invoice, ...prev.invoices];
                return { ...prev, invoices, financials: computeFinancials(invoices) };
              })
            }
            onSendInvoice={handleSendInvoice}
          />
        </div>
      </div>
    </div>
  );
}