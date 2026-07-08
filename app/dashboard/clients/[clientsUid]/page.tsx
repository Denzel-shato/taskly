// app/dashboard/clients/[clientsUid]/page.tsx
//
// Thin shell. The actual Firestore read happens client-side in
// ClientProfileClient — a Server Component can't carry the browser's
// Firebase Auth session, so reading here would always look
// unauthenticated to Firestore's security rules regardless of how
// permissive they are.

import { getClientPagePermissions } from "./lib/permissions/client-permissions";
import { ClientProfileClient } from "./components/ClientProfileClient";

interface ClientProfilePageProps {
  params: Promise<{ clientsUid: string }>;
}

export default async function ClientProfilePage({
  params,
}: ClientProfilePageProps) {
  const { clientsUid } = await params;

  // Synchronous stub, no Firestore involved — safe to keep server-side.
  // Once real role checks are added here, revisit whether this also needs
  // to move client-side.
  const permissions = getClientPagePermissions();

  return (
    <ClientProfileClient clientUid={clientsUid} permissions={permissions} />
  );
}
