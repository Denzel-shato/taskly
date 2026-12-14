"use client";

// app/dashboard/messages/components/MessagesListClient.tsx
//
// Mirrors ProjectsListClient.tsx / InvoicesListClient.tsx: wait for
// profile.uid before querying, cancelled flag against unmount,
// .then/.catch. Adds a simple client-name search filter, same idea as
// the search on the existing projects list page.

import { useEffect, useMemo, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { ConversationsList } from "./ConversationsList";
import { getConversationsList } from "../lib/get-conversations-list";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { ConversationSummary } from "../../clients/[clientsUid]/types/message";

function MessagesListSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

export function MessagesListClient() {
  const profile = useAuthstore((state) => state.profile);

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);

    getConversationsList(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setConversations(result);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[MessagesListClient] getConversationsList failed:", err);
        if (cancelled) return;
        setError("Couldn't load messages. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter(
      (c) =>
        c.clientName.toLowerCase().includes(term) ||
        c.clientCompany?.toLowerCase().includes(term)
    );
  }, [conversations, search]);

  if (loading) {
    return (
      <div className="taskly-agency-route taskly-agency-messages mx-auto max-w-[800px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="taskly-agency-list-header">
          <div>
            <p className="taskly-eyebrow">Client relationships</p>
            <h1>Messages</h1>
            <p>Keep every client conversation close to the work.</p>
          </div>
        </header>
        <MessagesListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="taskly-agency-route taskly-agency-messages mx-auto max-w-[800px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-messages mx-auto max-w-[800px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="taskly-agency-list-header">
        <div>
          <p className="taskly-eyebrow">Client relationships</p>
          <h1>Messages</h1>
          <p>Keep every client conversation close to the work.</p>
        </div>
      </header>
      <input
        aria-label="Search client conversations"
        className="taskly-agency-message-search w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        placeholder="Search clients…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <ConversationsList conversations={filtered} />
    </div>
  );
}
