"use client";

// app/dashboard/clients/[clientsUid]/chat/ChatPageClient.tsx
//
// Full-page replacement for the old ChatDialog modal. Fetches just enough
// client identity to render a header (see get-client-basic.ts), then hands
// off to ChatView for the actual message list/composer.

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { ArrowLeft, UserX } from "lucide-react";
import { auth } from "../../../../lib/firebase/client";
import { Button } from "../components/ui/Button";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/Avatar";
import { getInitials } from "../lib/format";
import { getClientBasicInfo } from "../lib/get-client-basic";
import { ChatView } from "./ChatView";
import type { Client } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

interface ChatPageClientProps {
  clientUid: string;
  permissions: ClientPagePermissions;
}

export function ChatPageClient({
  clientUid,
  permissions,
}: ChatPageClientProps) {
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  // Same reasoning as ChatView: Firebase Auth resolves the signed-in
  // user asynchronously, so a Firestore read fired before that resolves
  // can get rejected by security rules as unauthenticated — which would
  // otherwise render as a false "client not found".
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, () => {
      setAuthReady(true);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!authReady) return;

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    getClientBasicInfo(clientUid)
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        setClient(result);
        setLoading(false);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("ChatPageClient: failed to load client", error);
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientUid, authReady]);

  if (loading) {
    return (
      <div className="mx-auto flex h-[70vh] max-w-3xl items-center justify-center px-4">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }

  if (notFound || !client) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-4 px-4 py-24 text-center">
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

  if (!permissions.canSendMessage) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <p className="text-sm font-medium text-foreground">
          You don&apos;t have access to messages for this client.
        </p>
        <Button asChild size="sm" variant="outline">
          <Link href={`/dashboard/clients/${clientUid}`}>Back to Client</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-chat mx-auto flex h-[calc(100vh-4rem)] w-full flex-col sm:px-6">
      {/* h-[calc(100vh-4rem)] assumes a ~4rem dashboard chrome/nav height —
          adjust the offset to match your actual layout header. */}
      <div className="taskly-agency-chat-header flex items-center gap-3 pb-4 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]">
        <Button
          asChild
          variant="outline"
          size="icon"
          aria-label="Back to client"
        >
          <Link href={`/dashboard/clients/${clientUid}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarImage src={client.avatarUrl} alt={client.name} />
          <AvatarFallback className="text-xs">
            {getInitials(client.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {client.name}
          </p>
          {client.company && (
            <p className="truncate text-xs text-muted-foreground">
              {client.company}
            </p>
          )}
        </div>
      </div>

      <ChatView clientId={client.uid} agencyId={client.agencyId} />
    </div>
  );
}
