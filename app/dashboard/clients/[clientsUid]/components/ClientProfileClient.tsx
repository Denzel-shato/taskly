"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, UserX } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { auth } from "../../../../lib/firebase/client";
import { ClientHeader } from "./ClientHeader";
import { ClientFile } from "./ClientFile";
import { ClientProfileSkeleton } from "./ClientProfileSkeleton";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { CreateInvoiceDialog } from "./CreateInvoiceDialog";
import { getClientProfile } from "../lib/get-client-profile";
import { createNote } from "../lib/note-mutations";
import { markInvoiceAsPaid } from "../lib/invoice-mutations";
import { sendInvoiceNotification } from "../lib/send-invoice-notifications";
import { computeProjectProgress, computeFinancials } from "../lib/derive";
import { deriveClientActivity } from "../lib/derive-activity";
import type { Client, ClientProfileData, Invoice } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";
import styles from "./ClientFile.module.css";

interface ClientProfileClientProps {
  clientUid: string;
  permissions: ClientPagePermissions;
}
type ClientProfileLoadState = { key: string; data: ClientProfileData | null; error: string | null };

export function ClientProfileClient({ clientUid, permissions }: ClientProfileClientProps) {
  const profile = useAuthstore((state) => state.profile);
  const agencyUid = profile?.uid ?? auth.currentUser?.uid ?? null;
  const [loadState, setLoadState] = useState<ClientProfileLoadState | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);
  const requestKey = (agencyUid ?? "pending") + ":" + clientUid + ":" + retryCount;

  useEffect(() => {
    if (!agencyUid) return;
    let cancelled = false;
    getClientProfile(clientUid)
      .then((result) => { if (!cancelled) setLoadState({ key: requestKey, data: result, error: null }); })
      .catch((error) => {
        console.error("[ClientProfileClient] getClientProfile failed:", error);
        if (!cancelled) setLoadState({ key: requestKey, data: null, error: "Couldn't load this client file. Please try again." });
      });
    return () => { cancelled = true; };
  }, [agencyUid, clientUid, retryCount, requestKey]);

  const current = loadState?.key === requestKey ? loadState : null;
  const data = current?.data ?? null;
  const viewData = useMemo(() => {
    if (!data) return null;
    return {
      ...data,
      projectProgress: computeProjectProgress(data.projects),
      financials: computeFinancials(data.invoices),
      activity: deriveClientActivity(data.projects, data.invoices, data.notes),
    };
  }, [data]);

  function updateProfileData(update: (previous: ClientProfileData) => ClientProfileData) {
    setLoadState((previous) => {
      if (!previous || previous.key !== requestKey || !previous.data) return previous;
      return { ...previous, data: update(previous.data) };
    });
  }

  async function handleAddNote(content: string) {
    if (!viewData) throw new Error("The client file is not ready.");
    const user = auth.currentUser;
    if (!user) throw new Error("You must be signed in to add a note.");
    const author = { uid: user.uid, name: profile?.fullName || user.email || "Unknown", avatarUrl: user.photoURL };
    const note = await createNote({ clientId: viewData.client.uid, content }, viewData.client.agencyId, author);
    updateProfileData((previous) => ({ ...previous, notes: [note, ...previous.notes] }));
  }

  async function handleSendInvoice(invoice: Invoice) {
    if (!viewData) throw new Error("The client file is not ready.");
    const user = auth.currentUser;
    if (!user) throw new Error("You must be signed in to send an invoice.");
    const sender = { uid: user.uid, name: profile?.fullName || user.email || "Unknown", avatarUrl: user.photoURL };
    const updated = await sendInvoiceNotification(invoice, viewData.client, viewData.client.agencyId, sender);
    updateProfileData((previous) => ({ ...previous, invoices: previous.invoices.map((item) => item.uid === updated.uid ? updated : item) }));
  }

  async function handleMarkInvoiceAsPaid(invoice: Invoice) {
    const updated = await markInvoiceAsPaid(invoice);
    updateProfileData((previous) => ({ ...previous, invoices: previous.invoices.map((item) => item.uid === updated.uid ? updated : item) }));
  }

  function handleClientUpdated(updated: Client) {
    updateProfileData((previous) => ({ ...previous, client: updated }));
  }

  if (!current) return <div className={styles.page}><ClientProfileSkeleton /></div>;

  if (current.error) {
    return <div className={styles.page}><div className={styles.statusPage}><AlertCircle size={22} aria-hidden="true" /><h1>Client file unavailable</h1><p role="alert">{current.error}</p><button type="button" onClick={() => setRetryCount((count) => count + 1)}>Try again</button></div></div>;
  }
  if (!viewData) {
    return <div className={styles.page}><div className={styles.statusPage}><UserX size={22} aria-hidden="true" /><h1>Client not found</h1><p>This client doesn’t exist or you may not have access to it.</p><Link href="/dashboard/clients">Back to clients</Link></div></div>;
  }

  return (
    <div className={styles.page}>
      <ClientHeader client={viewData.client} permissions={permissions} onClientUpdated={handleClientUpdated} onCreateProject={() => setCreateProjectOpen(true)} />
      <ClientFile data={viewData} permissions={permissions} onCreateProject={() => setCreateProjectOpen(true)} onCreateInvoice={() => setCreateInvoiceOpen(true)} onAddNote={handleAddNote} onSendInvoice={handleSendInvoice} onMarkInvoiceAsPaid={handleMarkInvoiceAsPaid} />
      <CreateProjectDialog clientId={viewData.client.uid} agencyId={viewData.client.agencyId} open={createProjectOpen} onOpenChange={setCreateProjectOpen} onCreated={(project) => updateProfileData((previous) => ({ ...previous, projects: [project, ...previous.projects] }))} />
      <CreateInvoiceDialog clientId={viewData.client.uid} agencyId={viewData.client.agencyId} open={createInvoiceOpen} onOpenChange={setCreateInvoiceOpen} onCreated={(invoice) => updateProfileData((previous) => ({ ...previous, invoices: [invoice, ...previous.invoices] }))} />
    </div>
  );
}
