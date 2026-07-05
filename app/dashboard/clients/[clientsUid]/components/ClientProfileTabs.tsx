// components/clients/ClientProfileTabs.tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/Tabs";
import { ClientOverview } from "./ClientOverview";
import { ClientProjectsTable } from "./ClientProjectsTable";
import { ClientInvoicesTable } from "./ClientInvoicesTable";
import { ClientActivityTimelineList } from "./ClientActivityTimelineList";
import { ClientNotes } from "./ClientNotes";
import type { ClientProfileData, Invoice } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

interface ClientProfileTabsProps {
  data: ClientProfileData;
  permissions: ClientPagePermissions;
  onAddNote?: (content: string) => void;
  onCreateInvoice?: () => void;
  onSendInvoice?: (invoice: Invoice) => void | Promise<void>;
  onMarkInvoiceAsPaid?: (invoice: Invoice) => void | Promise<void>;
}

export function ClientProfileTabs({
  data,
  permissions,
  onAddNote,
  onCreateInvoice,
  onSendInvoice,
  onMarkInvoiceAsPaid,
}: ClientProfileTabsProps) {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="invoices">Invoices</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="animate-in fade-in duration-200">
        <ClientOverview data={data} />
      </TabsContent>

      <TabsContent value="projects" className="animate-in fade-in duration-200">
        <ClientProjectsTable
          projects={data.projects}
          permissions={permissions}
        />
      </TabsContent>

      <TabsContent value="invoices" className="animate-in fade-in duration-200">
        <ClientInvoicesTable
          invoices={data.invoices}
          permissions={permissions}
          onCreateInvoice={onCreateInvoice}
          onSendInvoice={onSendInvoice}
          onMarkAsPaid={onMarkInvoiceAsPaid}
        />
      </TabsContent>

      <TabsContent value="activity" className="animate-in fade-in duration-200">
        <ClientActivityTimelineList activity={data.activity} />
      </TabsContent>

      <TabsContent value="notes" className="animate-in fade-in duration-200">
        <ClientNotes
          notes={data.notes}
          permissions={permissions}
          onAddNote={onAddNote}
        />
      </TabsContent>
    </Tabs>
  );
}
