"use client";

// components/ClientProfileClient.tsx
//
// Fetches the client bundle itself, client-side — a Server Component
// can't carry the browser's Firebase Auth session, so Firestore reads
// attempted there always look unauthenticated to security rules,
// regardless of how permissive those rules are. This component runs in
// the browser, where the real signed-in session exists.
//
// Also owns the state that multiple sibling components need to react to
// (creating a project must update both the KPI cards and the Projects
// tab; editing the client must update the header and anywhere else
// client fields are shown).
//
// Next natural step once this is stable: replace the one-shot fetch below
// with an onSnapshot listener so multiple browser tabs/collaborators stay
// in sync — this component's shape doesn't need to change much for that.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { UserX } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { auth } from "../../../../lib/firebase/client";
import { Button } from "./ui/Button";
import { ClientHeader } from "./ClientHeader";
import { ClientSummaryCards } from "./ClientSummaryCards";
import { ClientProfileTabs } from "./ClientProfileTabs";
import { ClientSidebar } from "./ClientSidebar";
import { ClientProfileSkeleton } from "./ClientProfileSkeleton";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { CreateInvoiceDialog } from "./CreateInvoiceDialog";
import { getClientProfile } from "../lib/get-client-profile";
import { createNote } from "../lib/note-mutations";
import { markInvoiceAsPaid } from "../lib/invoice-mutations";
import { sendInvoiceNotification } from "../lib/send-invoice-notifications";
import { computeProjectProgress, computeFinancials } from "../lib/derive";
import { deriveClientActivity } from "../lib/derive-activity";
import type {
  Client,
  ClientProject,
  ClientProfileData,
  Invoice,
} from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

interface ClientProfileClientProps {
  clientUid: string;
  permissions: ClientPagePermissions;
}

export function ClientProfileClient({
  clientUid,
  permissions,
}: ClientProfileClientProps) {
  const profile = useAuthstore((state) => state.profile);

  const [data, setData] = useState<ClientProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFoundState] = useState(false);

  const [client, setClient] = useState<Client | null>(null);
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [notes, setNotes] = useState<ClientProfileData["notes"]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFoundState(false);

    getClientProfile(clientUid).then((result) => {
      if (cancelled) return;
      if (!result) {
        setNotFoundState(true);
        setLoading(false);
        return;
      }
      setData(result);
      setClient(result.client);
      setProjects(result.projects);
      setNotes(result.notes);
      setInvoices(result.invoices);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [clientUid]);

  async function handleAddNote(content: string) {
    if (!client) return;
    const user = auth.currentUser;
    if (!user) {
      throw new Error("You must be signed in to add a note.");
    }
    const author = {
      uid: user.uid,
      name: profile?.fullName || user.email || "Unknown",
      avatarUrl: user.photoURL,
    };
    const note = await createNote(
      { clientId: client.uid, content },
      client.agencyId,
      author
    );
    setNotes((prev) => [note, ...prev]);
  }

  async function handleSendInvoice(invoice: Invoice) {
    if (!client) return;
    const user = auth.currentUser;
    if (!user) {
      throw new Error("You must be signed in to send an invoice.");
    }
    const sender = {
      uid: user.uid,
      name: profile?.fullName || user.email || "Unknown",
      avatarUrl: user.photoURL,
    };
    const updated = await sendInvoiceNotification(
      invoice,
      client,
      client.agencyId,
      sender
    );
    setInvoices((prev) =>
      prev.map((inv) => (inv.uid === updated.uid ? updated : inv))
    );
  }

  async function handleMarkInvoiceAsPaid(invoice: Invoice) {
    const updated = await markInvoiceAsPaid(invoice);
    setInvoices((prev) =>
      prev.map((inv) => (inv.uid === updated.uid ? updated : inv))
    );
  }

  // Recomputed whenever projects/invoices/notes change, rather than
  // trusting the fetched snapshot — so a newly created project, a note,
  // or an invoice status change is reflected immediately in the KPI
  // cards, Overview tab, and Activity tab.
  const projectProgress = useMemo(
    () => computeProjectProgress(projects),
    [projects]
  );
  const financials = useMemo(() => computeFinancials(invoices), [invoices]);
  const activity = useMemo(
    () => deriveClientActivity(projects, invoices, notes),
    [projects, invoices, notes]
  );

  if (loading) {
    return (
      <div className={"mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 " + (profile?.accountType === "agency" ? "taskly-agency-route taskly-agency-client-detail" : "")}>
        <ClientProfileSkeleton />
      </div>
    );
  }

  if (notFound || !client || !data) {
    return (
      <div className={"mx-auto flex max-w-[1400px] flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6 lg:px-8 " + (profile?.accountType === "agency" ? "taskly-agency-route taskly-agency-client-detail" : "")}>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <UserX className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            Client not found
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            This client doesn&apos;t exist or you may not have access to it.
          </p>
        </div>
        <Button asChild size="sm" className="mt-2">
          <Link href="/dashboard/clients">Back to Clients</Link>
        </Button>
      </div>
    );
  }

  const mergedData: ClientProfileData = {
    ...data,
    client,
    projects,
    notes,
    invoices,
    projectProgress,
    financials,
    activity,
  };

  return (
    <div className={"mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 " + (profile?.accountType === "agency" ? "taskly-agency-route taskly-agency-client-detail" : "")}>
      <ClientHeader
        client={client}
        permissions={permissions}
        onClientUpdated={setClient}
        onCreateProject={() => setCreateProjectOpen(true)}
      />

      <ClientSummaryCards data={mergedData} />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="min-w-0 flex-1">
          <ClientProfileTabs
            data={mergedData}
            permissions={permissions}
            onAddNote={handleAddNote}
            onCreateInvoice={() => setCreateInvoiceOpen(true)}
            onSendInvoice={handleSendInvoice}
            onMarkInvoiceAsPaid={handleMarkInvoiceAsPaid}
          />
        </div>
        <div className="w-full lg:w-72 lg:shrink-0">
          <ClientSidebar
            client={client}
            files={data.files}
            projects={projects}
          />
        </div>
      </div>

      <CreateProjectDialog
        clientId={client.uid}
        agencyId={client.agencyId}
        open={createProjectOpen}
        onOpenChange={setCreateProjectOpen}
        onCreated={(project) => setProjects((prev) => [project, ...prev])}
      />

      <CreateInvoiceDialog
        clientId={client.uid}
        agencyId={client.agencyId}
        open={createInvoiceOpen}
        onOpenChange={setCreateInvoiceOpen}
        onCreated={(invoice) => setInvoices((prev) => [invoice, ...prev])}
      />
    </div>
  );
}
