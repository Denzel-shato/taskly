"use client";

// components/ChatDialog.tsx
//
// Agency-side message thread for a client. Bubble layout is already
// two-column (agency right/gradient, client left/muted) even though only
// "agency" senderType exists today — no rework needed once a client
// portal can actually send messages here too.

import { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { auth } from "../../../../lib/firebase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/Dialog";
import { Button } from "./ui/Button";
import { Textarea } from "./ui/TextArea";
import { Avatar, AvatarFallback } from "./ui/Avatar";
import { EmptyState } from "./EmptyState";
import { subscribeToMessages } from "../lib/message-listeners";
import { sendMessage } from "../lib/message-mutations";
import { getInitials } from "../lib/format";
import type { ClientMessage } from "../types/client";

interface ChatDialogProps {
  clientId: string;
  agencyId: string;
  clientName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatMessageTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function ChatDialog({
  clientId,
  agencyId,
  clientName,
  open,
  onOpenChange,
}: ChatDialogProps) {
  const profile = useAuthstore((state) => state.profile);

  const [messages, setMessages] = useState<ClientMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Subscribe only while the dialog is actually open — an onSnapshot
  // listener left running after close would keep billing reads forever.
  useEffect(() => {
    if (!open) return;

    setLoading(true);
    const unsubscribe = subscribeToMessages(
      clientId,
      (msgs) => {
        setMessages(msgs);
        setLoading(false);
      },
      () => {
        setError("Couldn't load messages. Please try again.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [open, clientId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed) return;

    const user = auth.currentUser;
    if (!user) {
      setError("You must be signed in to send a message.");
      return;
    }

    setError(null);
    setSending(true);
    try {
      await sendMessage({ clientId, content: trimmed }, agencyId, {
        uid: user.uid,
        name: profile?.fullName || user.email || "Unknown",
        avatarUrl: user.photoURL,
      });
      setDraft("");
      // No optimistic push here — the onSnapshot listener above will
      // pick up the new doc and update `messages` on its own.
    } catch {
      setError("Something went wrong sending that message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[70vh] max-w-lg flex-col">
        <DialogHeader>
          <DialogTitle>{clientName}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-3 overflow-y-auto px-1 py-2">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2
                className="h-5 w-5 animate-spin text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          ) : messages.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No messages yet"
              description="Start the conversation with this client."
            />
          ) : (
            messages.map((message) => {
              const isAgency = message.sender.type === "agency";
              return (
                <div
                  key={message.uid}
                  className={`flex gap-2 ${
                    isAgency ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {!isAgency && (
                    <Avatar className="h-7 w-7 shrink-0">
                      <AvatarFallback className="text-xs">
                        {getInitials(message.sender.name)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`flex max-w-[75%] flex-col gap-0.5 ${
                      isAgency ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={
                        isAgency
                          ? "rounded-2xl rounded-br-sm bg-gradient-to-r from-blue-500 to-cyan-400 px-3.5 py-2 text-sm text-white"
                          : "rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2 text-sm text-foreground"
                      }
                    >
                      {message.content}
                    </div>
                    <span className="px-1 text-xs text-muted-foreground">
                      {formatMessageTime(message.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {error && <p className="px-1 text-sm text-danger">{error}</p>}

        <div className="flex items-end gap-2 pt-3 shadow-[inset_0_1px_0_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message…"
            className="min-h-10 flex-1 resize-none"
            rows={1}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!draft.trim() || sending}
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
