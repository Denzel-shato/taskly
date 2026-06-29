"use client";

import { motion } from "framer-motion";
import { MailOpen } from "lucide-react";
import type { MessageItem } from "./types/dashboard";
import EmptyState from "./EmptyState";

interface MessagesCardProps {
  messages: MessageItem[];
}

export default function MessagesCard({ messages }: MessagesCardProps) {
  const unreadCount = messages.filter((m) => m.unread).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-[14.5px] font-semibold text-foreground">Unread Messages</h3>
        {unreadCount > 0 && (
          <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-500">
            {unreadCount} new
          </span>
        )}
      </div>

      {messages.length === 0 ? (
        <EmptyState
          icon={MailOpen}
          title="Inbox is clear"
          description="New client messages will land here."
        />
      ) : (
        <div className="mt-4 max-h-[220px] space-y-1 overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted"
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[11px] font-semibold text-white">
                {msg.initials}
                {msg.unread && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-cyan-500 ring-2 ring-background" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`truncate text-[13px] ${msg.unread ? "font-semibold text-foreground" : "font-medium text-muted-foreground"}`}
                  >
                    {msg.sender}
                  </p>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{msg.time}</span>
                </div>
                <p className="truncate text-[12px] text-muted-foreground">{msg.preview}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}