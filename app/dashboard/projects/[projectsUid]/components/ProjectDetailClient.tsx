"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getProjectProfile } from "../../lib/get-agency-project-profile";
import type { ProjectProfileData } from "../../../clients/[clientsUid]/types/project";
import { ClientProjectDetailView } from "./ClientProjectDetailView";
import { AgencyProjectDetailView } from "./AgencyProjectDetailView";
import { computeFinancials } from "../../../clients/[clientsUid]/lib/derive";
import { sendInvoiceViaChat } from "../../../invoices/[invoicesUid]/lib/send-invoice-via-chat";
import type { Invoice, ClientNote, ClientProject } from "../../../clients/[clientsUid]/types/client";
import styles from "./AgencyProjectDetail.module.css";

type ProjectLoadState = {
  key: string;
  data: ProjectProfileData | null;
  error: string | null;
  notFound: boolean;
};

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
  const requestKey = (profile?.uid ?? "pending") + ":" + projectUid;
  const [loadState, setLoadState] = useState<ProjectLoadState | null>(null);

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    getProjectProfile(projectUid)
      .then((result) => {
        if (cancelled) return;
        setLoadState({ key: requestKey, data: result, error: null, notFound: !result });
      })
      .catch((err) => {
        console.error("[ProjectDetailClient] getProjectProfile failed:", err);
        if (cancelled) return;
        setLoadState({
          key: requestKey,
          data: null,
          error: "Couldn't load this project. Please try again.",
          notFound: false,
        });
      });
    return () => { cancelled = true; };
  }, [profile?.uid, projectUid, requestKey]);

  const current = loadState?.key === requestKey ? loadState : null;
  const isClient = profile?.accountType === "client";

  if (!current) return <ProjectDetailSkeleton client={isClient} />;
  if (current.notFound) {
    return <ProjectDetailMessage client={isClient} title="This project isn’t available." message="It may have been removed, or your account may no longer have access to it." />;
  }
  if (current.error || !current.data) {
    return <ProjectDetailMessage client={isClient} title="We couldn’t load this project." message={current.error ?? "Something went wrong. Please try again."} />;
  }

  const data = current.data;

  function updateData(update: (previous: ProjectProfileData) => ProjectProfileData) {
    setLoadState((previous) => {
      if (!previous || previous.key !== requestKey || !previous.data) return previous;
      return { ...previous, data: update(previous.data) };
    });
  }

  if (isClient) return <ClientProjectDetailView data={data} />;

  async function handleSendInvoice(invoice: Invoice) {
    if (!profile) return;
    const updated = await sendInvoiceViaChat(invoice, data.client, profile.uid, {
      uid: profile.uid, name: profile.fullName, avatarUrl: null,
    });
    updateData((previous) => {
      const invoices = previous.invoices.map((item) => item.uid === updated.uid ? updated : item);
      return { ...previous, invoices, financials: computeFinancials(invoices) };
    });
  }

  function handleProjectUpdated(patch: Partial<ClientProject>) {
    updateData((previous) => ({ ...previous, project: { ...previous.project, ...patch } }));
  }
  function handleTeamUpdated(assignedTeam: ClientProject["assignedTeam"]) {
    updateData((previous) => ({ ...previous, project: { ...previous.project, assignedTeam } }));
  }
  function handleNoteAdded(note: ClientNote) {
    updateData((previous) => ({ ...previous, notes: [note, ...previous.notes] }));
  }
  function handleInvoiceCreated(invoice: Invoice) {
    updateData((previous) => {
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
