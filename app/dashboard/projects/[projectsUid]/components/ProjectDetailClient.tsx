"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, UserX } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getProjectProfile } from "../../lib/get-agency-project-profile";
import type { ProjectProfileData } from "../../../clients/[clientsUid]/types/project";
import { ClientProjectDetailView } from "./ClientProjectDetailView";
import { AgencyProjectDetailView } from "./AgencyProjectDetailView";
import { computeFinancials } from "../../../clients/[clientsUid]/lib/derive";
import { sendInvoiceViaChat } from "../../../invoices/[invoicesUid]/lib/send-invoice-via-chat";
import type { Invoice, ClientNote, ClientProject } from "../../../clients/[clientsUid]/types/client";
import styles from "./AgencyProjectDetail.module.css";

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
    <div className={styles.page} aria-busy="true" aria-label="Loading project">
      <div className={styles.skeletonHeader}>
        <span className={styles.skeletonLine + " " + styles.skeletonLineShort} />
        <span className={styles.skeletonLine + " " + styles.skeletonLineTitle} />
        <span className={styles.skeletonLine + " " + styles.skeletonLineShort} />
      </div>
      <div className={styles.skeletonSummary}>{Array.from({ length: 4 }).map((_, i) => <span key={i} className={styles.skeletonPanel} />)}</div>
      <div className={styles.skeletonGrid}><span className={styles.skeletonPanel} /><span className={styles.skeletonPanel} /><span className={styles.skeletonPanel} /></div>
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
    <div className={styles.page}>
      <div className={styles.statusPage}>
        <AlertCircle size={22} aria-hidden="true" />
        <h1>{title}</h1>
        <p role="alert">{message}</p>
        <Link href="/dashboard/projects">Back to projects</Link>
      </div>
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
        if (!result) setNotFound(true);
        else setData(result);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[ProjectDetailClient] getProjectProfile failed:", err);
        if (cancelled) return;
        setError("Couldn't load this project. Please try again.");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [profile?.uid, projectUid]);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  if (loading) return <ProjectDetailSkeleton client={profile?.accountType === "client"} />;
  if (notFound) {
    return <ProjectDetailMessage client={profile?.accountType === "client"} title="This project isn’t available." message="It may have been removed, or your account may no longer have access to it." />;
  }
  if (error || !data) {
    return <ProjectDetailMessage client={profile?.accountType === "client"} title="We couldn’t load this project." message={error ?? "Something went wrong. Please try again."} />;
  }

  if (profile?.accountType === "client") return <ClientProjectDetailView data={data} />;

  async function handleSendInvoice(invoice: Invoice) {
    if (!profile || !data) return;
    const updated = await sendInvoiceViaChat(invoice, data.client, profile.uid, {
      uid: profile.uid, name: profile.fullName, avatarUrl: null,
    });
    setData((previous) => {
      if (!previous) return previous;
      const invoices = previous.invoices.map((item) => item.uid === updated.uid ? updated : item);
      return { ...previous, invoices, financials: computeFinancials(invoices) };
    });
  }

  function handleProjectUpdated(patch: Partial<ClientProject>) {
    setData((previous) => previous ? { ...previous, project: { ...previous.project, ...patch } } : previous);
  }
  function handleTeamUpdated(assignedTeam: ClientProject["assignedTeam"]) {
    setData((previous) => previous ? { ...previous, project: { ...previous.project, assignedTeam } } : previous);
  }
  function handleNoteAdded(note: ClientNote) {
    setData((previous) => previous ? { ...previous, notes: [note, ...previous.notes] } : previous);
  }
  function handleInvoiceCreated(invoice: Invoice) {
    setData((previous) => {
      if (!previous) return previous;
      const invoices = [invoice, ...previous.invoices];
      return { ...previous, invoices, financials: computeFinancials(invoices) };
    });
  }

  return (
    <AgencyProjectDetailView
      data={data}
      onProjectUpdated={handleProjectUpdated}
      onTeamUpdated={handleTeamUpdated}
      onNoteAdded={handleNoteAdded}
      onInvoiceCreated={handleInvoiceCreated}
      onSendInvoice={handleSendInvoice}
    />
  );
}
