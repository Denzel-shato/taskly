"use client";

// components/clients/ClientProfileClient.tsx
//
// Owns the client-side state that multiple sibling components need to
// react to (creating a project must update both the KPI cards and the
// Projects tab; editing the client must update the header and anywhere
// else client fields are shown). page.tsx stays a thin Server Component
// that fetches once and hands the initial snapshot here.
//
// When this is wired to real Firestore, the natural next step is
// replacing this local state with an onSnapshot listener (or React Query /
// SWR) so multiple browser tabs stay in sync too — this component's shape
// doesn't need to change for that, only how state gets set.

import { useMemo, useState } from "react";
import { ClientHeader } from "./ClientHeader";
import { ClientSummaryCards } from "./ClientSummaryCards";
import { ClientProfileTabs } from "./ClientProfileTabs";
import { ClientSidebar } from "./ClientSidebar";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { CreateInvoiceDialog } from "./CreateInvoiceDialog";
import { createNote } from "../lib/note-mutations";
import { markInvoiceAsPaid, sendInvoice } from "../lib/invoice-mutations";
import type {
  Client,
  ClientProject,
  ClientProfileData,
  ProjectProgressSummary,
  Invoice,
  FinancialSummary,
} from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

interface ClientProfileClientProps {
  data: ClientProfileData;
  permissions: ClientPagePermissions;
}

function computeProjectProgress(
  projects: ClientProject[]
): ProjectProgressSummary {
  return {
    completed: projects.filter((p) => p.status === "completed").length,
    inProgress: projects.filter((p) => p.status === "in_progress").length,
    upcoming: projects.filter((p) => p.status === "upcoming").length,
    cancelled: projects.filter((p) => p.status === "cancelled").length,
  };
}

// Recomputed from the actual invoice list, same reasoning as
// computeProjectProgress — so creating, sending, or paying an invoice is
// reflected immediately in the KPI cards and Overview tab. Drafts don't
// count toward totalInvoiced yet since they haven't actually been billed
// to the client — only "sent" and "paid" invoices are real charges.
function computeFinancials(invoices: Invoice[]): FinancialSummary {
  const billedInvoices = invoices.filter((inv) => inv.status !== "draft");
  const currency = invoices[0]?.currency ?? "USD";
  const totalInvoiced = billedInvoices.reduce(
    (sum, inv) => sum + inv.amount,
    0
  );
  const paidInvoices = invoices.filter((inv) => inv.status === "paid");
  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const outstanding = invoices
    .filter((inv) => inv.status === "sent")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const averageInvoice =
    billedInvoices.length > 0 ? totalInvoiced / billedInvoices.length : 0;
  const lastPaymentDate = paidInvoices
    .map((inv) => inv.paidDate)
    .filter((d): d is Date => Boolean(d))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return {
    totalInvoiced,
    totalPaid,
    outstanding,
    averageInvoice,
    lastPaymentDate,
    currency,
  };
}

export function ClientProfileClient({
  data,
  permissions,
}: ClientProfileClientProps) {
  const [client, setClient] = useState<Client>(data.client);
  const [projects, setProjects] = useState<ClientProject[]>(data.projects);
  const [notes, setNotes] = useState(data.notes);
  const [invoices, setInvoices] = useState<Invoice[]>(data.invoices);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);

  async function handleAddNote(content: string) {
    const note = await createNote({ clientId: client.uid, content });
    setNotes((prev) => [note, ...prev]);
  }

  async function handleSendInvoice(invoice: Invoice) {
    const updated = await sendInvoice(invoice);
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

  // Recomputed whenever `projects` changes, rather than trusting the
  // static mock summary — so a newly created project is reflected
  // immediately in the Overview tab's progress breakdown too.
  const projectProgress = useMemo(
    () => computeProjectProgress(projects),
    [projects]
  );
  const financials = useMemo(() => computeFinancials(invoices), [invoices]);

  const mergedData: ClientProfileData = {
    ...data,
    client,
    projects,
    notes,
    invoices,
    projectProgress,
    financials,
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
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
        open={createProjectOpen}
        onOpenChange={setCreateProjectOpen}
        onCreated={(project) => setProjects((prev) => [project, ...prev])}
      />

      <CreateInvoiceDialog
        clientId={client.uid}
        open={createInvoiceOpen}
        onOpenChange={setCreateInvoiceOpen}
        onCreated={(invoice) => setInvoices((prev) => [invoice, ...prev])}
      />
    </div>
  );
}
