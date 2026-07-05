// app/dashboard/clients/[clientsUid]/page.tsx
//
// Server Component. Fetches the client bundle once and hands it to
// ClientProfileClient, which owns the state that needs to be shared
// across sibling components (header, KPI cards, tabs, sidebar) — e.g.
// creating a project needs to update the KPI cards and Projects tab at
// once, not just the component that opened the dialog.

import { notFound } from "next/navigation";
import { ClientProfileClient } from "./components/ClientProfileClient";
import { getClientProfile } from "./lib/client-mock-data";
import { getClientPagePermissions } from "./lib/permissions/client-permissions";

interface ClientProfilePageProps {
  params: Promise<{ clientsUid: string }>;
}

export default async function ClientProfilePage({
  params,
}: ClientProfilePageProps) {
  const { clientsUid } = await params;
  const data = await getClientProfile(clientsUid);

  if (!data) {
    notFound();
  }

  // Replace with the app's real permission source; see
  // lib/permissions/client-permissions.ts for the adapter point.
  const permissions = getClientPagePermissions();

  return <ClientProfileClient data={data} permissions={permissions} />;
}
