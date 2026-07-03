// components/clients/ClientProfileTabs.tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/Tabs";
import { ClientOverview } from "./ClientOverview";
import { ClientProjectsTable } from "./ClientProjectsTable";
import { ClientInvoicesTable } from "./ClientInvoiceTable";
import { ClientActivityTimelineList } from "./ClientActivityTimelineList";
import { ClientNotes } from "./ClientNotes";
import type { ClientProfileData } from "../types/clients";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

interface ClientProfileTabsProps {
  data: ClientProfileData;
  permissions: ClientPagePermissions;
}

export function ClientProfileTabs({ data, permissions }: ClientProfileTabsProps) {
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
        <ClientProjectsTable projects={data.projects} permissions={permissions} />
      </TabsContent>

      <TabsContent value="invoices" className="animate-in fade-in duration-200">
        <ClientInvoicesTable invoices={data.invoices} permissions={permissions} />
      </TabsContent>

      <TabsContent value="activity" className="animate-in fade-in duration-200">
        <ClientActivityTimelineList activity={data.activity} />
      </TabsContent>

      <TabsContent value="notes" className="animate-in fade-in duration-200">
        <ClientNotes notes={data.notes} permissions={permissions} />
      </TabsContent>
    </Tabs>
  );
}