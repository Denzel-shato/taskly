"use client";

// app/dashboard/messages/components/ConversationsList.tsx
//
// Each row links straight to the existing chat page at
// /dashboard/clients/[clientsUid]/chat — no new chat UI is built here,
// since clientId already doubles as the conversation id and that page
// already handles rendering/sending messages.

import Link from "next/link";
import { Paperclip } from "lucide-react";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { ConversationSummary } from "../../clients/[clientsUid]/types/message";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function preview(conversation: ConversationSummary): string {
  const { lastMessage } = conversation;
  if (!lastMessage) return "No messages yet — start the conversation.";

  const prefix = lastMessage.sender.type === "agency" ? "You: " : "";
  if (lastMessage.content.trim()) {
    return `${prefix}${lastMessage.content}`;
  }
  if (lastMessage.attachments && lastMessage.attachments.length > 0) {
    const count = lastMessage.attachments.length;
    return `${prefix}Sent ${count} file${count === 1 ? "" : "s"}`;
  }
  return `${prefix}(empty message)`;
}

export function ConversationsList({
  conversations,
}: {
  conversations: ConversationSummary[];
}) {
  if (conversations.length === 0) {
    return (
      <Card className="taskly-agency-conversations-card">
        <CardContent className="py-12 text-center">
          <p className="text-sm text-muted-foreground">No clients yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="taskly-agency-conversations-card">
      <CardContent className="divide-y divide-border p-0">
        {conversations.map((conversation) => (
          <Link
            key={conversation.clientUid}
            href={`/dashboard/clients/${conversation.clientUid}/chat`}
            className="taskly-agency-conversation-row flex items-center gap-3 px-4 py-3 hover:bg-muted/50"
          >
            <span className="taskly-agency-conversation-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
              {initials(conversation.clientName)}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-foreground">
                  {conversation.clientName}
                  {conversation.clientCompany ? (
                    <span className="ml-1 font-normal text-muted-foreground">
                      · {conversation.clientCompany}
                    </span>
                  ) : null}
                </p>
                {conversation.lastMessage ? (
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatRelativeTime(conversation.lastMessage.createdAt)}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted-foreground">
                {conversation.lastMessage?.attachments?.length ? (
                  <Paperclip className="h-3.5 w-3.5 shrink-0" />
                ) : null}
                <span className="truncate">{preview(conversation)}</span>
              </p>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
