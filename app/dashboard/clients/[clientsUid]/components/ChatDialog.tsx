"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { auth } from "../../../../lib/firebase/client";
import { Dialog } from "@/app/components/taskly/primitives/Dialog";
import { Button } from "@/app/components/taskly/primitives/Button";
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

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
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

  async function handleSend(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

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
    } catch {
      setError("Something went wrong sending that message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={clientName}
      description="Messages with this client"
      className="taskly-dialog--wide taskly-dialog--chat"
      footer={
        <form className="taskly-chat-dialog-composer" onSubmit={handleSend}>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message…"
            aria-label="Write a message"
            rows={1}
            className="taskly-chat-dialog-input"
          />
          <Button
            type="submit"
            size="compact"
            disabled={!draft.trim() || sending}
            aria-label="Send message"
          >
            {sending ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
          </Button>
        </form>
      }
    >
      <div className="taskly-chat-dialog-messages" role="log" aria-label={`Conversation with ${clientName}`} aria-live="polite">
        {loading ? (
          <div className="flex h-full items-center justify-center py-12" role="status">
            <Loader2 className="h-5 w-5 animate-spin" style={{ color: "var(--taskly-secondary)" }} aria-hidden="true" />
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
              <div key={message.uid} className={`flex gap-2 ${isAgency ? "flex-row-reverse" : "flex-row"}`}>
                {!isAgency && (
                  <Avatar className="h-7 w-7 shrink-0">
                    <AvatarFallback className="text-xs">{getInitials(message.sender.name)}</AvatarFallback>
                  </Avatar>
                )}
                <div className={`flex max-w-[78%] flex-col gap-1 ${isAgency ? "items-end" : "items-start"}`}>
                  <div className={`taskly-chat-dialog-bubble ${isAgency ? "taskly-chat-dialog-bubble--agency" : "taskly-chat-dialog-bubble--client"}`}>
                    {message.content}
                  </div>
                  <span className="px-1 text-[10px]" style={{ color: "var(--taskly-secondary)" }}>
                    {formatMessageTime(message.createdAt)}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
      {error && <p className="mt-3 text-xs" style={{ color: "var(--taskly-alert)" }} role="alert">{error}</p>}
    </Dialog>
  );
}
