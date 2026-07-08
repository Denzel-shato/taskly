// app/dashboard/clients/[clientsUid]/chat/page.tsx
//
// Thin shell, same pattern as the parent [clientsUid]/page.tsx — the
// actual Firestore reads happen client-side in ChatPageClient, since a
// Server Component can't carry the browser's Firebase Auth session.

import { getClientPagePermissions } from "../lib/permissions/client-permissions";
import { ChatPageClient } from "./ChatPageClient";

interface ClientChatPageProps {
  params: Promise<{ clientsUid: string }>;
}

export default async function ClientChatPage({ params }: ClientChatPageProps) {
  const { clientsUid } = await params;

  // Synchronous stub, same as the parent page — revisit once real role
  // checks land here.
  const permissions = getClientPagePermissions();

  return <ChatPageClient clientUid={clientsUid} permissions={permissions} />;
}
