// app/dashboard/clients/[clientUid]/page.tsx
//
// Client profile page. Server Component: fetches the client bundle and
// composes the already-built header, KPI cards, tabs, and sidebar. No
// data-shaping logic lives here — getClientProfile already returns exactly
// what these components expect (see lib/mock/client-mock-data.ts), so
// swapping in a real Firestore fetch later shouldn't require touching this
// file's structure.

import { notFound } from "next/navigation";
import { ClientHeader } from "./components/ClientHeader";
import { ClientSummaryCards } from "./components/ClientSummaryCards";
import { ClientProfileTabs } from "./components/ClientProfileTabs";
import { ClientSidebar } from "./components/ClientSidebar";
import { getClientProfile } from "./lib/client-mock-data";
import { getClientPagePermissions } from "./lib/permissions/client-permissions";

interface ClientProfilePageProps {
  params: Promise<{ clientsUid: string }>;
}

export default async function ClientProfilePage({ params }: ClientProfilePageProps) {
  const { clientsUid } = await params;
  const data = await getClientProfile(clientsUid);

  if (!data) {
    notFound();
  }

  // Replace with the app's real permission source; see
  // lib/permissions/client-permissions.ts for the adapter point.
  const permissions = getClientPagePermissions();

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <ClientHeader client={data.client} permissions={permissions} />

      <ClientSummaryCards data={data} />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="min-w-0 flex-1">
          <ClientProfileTabs data={data} permissions={permissions} />
        </div>
        <div className="w-full lg:w-72 lg:shrink-0">
          <ClientSidebar client={data.client} files={data.files} projects={data.projects} />
        </div>
      </div>
    </div>
  );
}