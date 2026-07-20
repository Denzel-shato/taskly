"use client";

// app/dashboard/messages/components/MessagesRouteClient.tsx
//
// Branches by accountType: agency sees the full inbox (MessagesListClient,
// unchanged). Client sees their own single thread directly — no inbox
// needed for one conversation — via the same ChatView component the
// agency uses per-client, reused as-is rather than duplicated.

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { MessagesListClient } from "./MessagesListClient";
import { ChatView } from "../../clients/[clientsUid]/chat/ChatView";
import { ChatAgencyHeader } from "./ChatAgencyHeader";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import { MyClientRelationship, getMyClientRelationships } from "../../clients/[clientsUid]/lib/get-my-client-relationship";


function MessagesRouteSkeleton() {
  return (
    <div className="mx-auto max-w-[800px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function MessagesRouteClient() {
  const profile = useAuthstore((state) => state.profile);

  const [relationships, setRelationships] = useState<
    MyClientRelationship[] | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.uid || profile.accountType !== "client") return;
    let cancelled = false;

    getMyClientRelationships(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setRelationships(result);
      })
      .catch((err) => {
        console.error(
          "[MessagesRouteClient] getMyClientRelationships failed:",
          err
        );
        if (cancelled) return;
        setError("Couldn't load your conversation. Please try again.");
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, profile?.accountType]);

  if (!profile) {
    return <MessagesRouteSkeleton />;
  }

  if (profile.accountType === "agency") {
    return <MessagesListClient />;
  }

  // accountType === "client" from here down.

  if (error) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (relationships === null) {
    return <MessagesRouteSkeleton />;
  }

  if (relationships.length === 0) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">
          You&apos;re not connected to an agency yet.
        </p>
      </div>
    );
  }

  // A client could theoretically be linked to more than one agency —
  // there's no agency-switcher UI for that yet. Using the first
  // relationship until that becomes a real requirement.
  const relationship = relationships[0];

  return (
    <div className="mx-auto flex h-[calc(100vh-2rem)] w-full  flex-col px-4 py-6 sm:px-6 lg:px-8">
      <ChatAgencyHeader agencyId={relationship.agencyId} />
      <ChatView
        clientId={relationship.relationshipUid}
        agencyId={relationship.agencyId}
      />
    </div>
  );
}
