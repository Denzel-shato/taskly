"use client";

// app/dashboard/clients/[clientsUid]/chat/ChatView.tsx
//
// Same Firestore listener/mutation functions as the old ChatDialog, just
// page-shaped chrome instead of Dialog chrome, plus attachment support:
// pick files -> preview as removable chips -> upload to Firebase Storage
// on send (see lib/message-mutations.ts) -> render as image thumbnails or
// file chips in the thread once the doc comes back through the listener.
//
// UPDATED: this component is now reused by both agency and client
// accounts (see /dashboard/messages branching a client straight into
// their own thread via this same component). The only change needed for
// that: senderType is now derived from profile.accountType and passed
// through to sendMessage(), instead of relying on that function's
// default of "agency".

import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  File as FileIcon,
  Loader2,
  MessageSquare,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { auth } from "../../../../lib/firebase/client";
import { Button } from "../components/ui/Button";
import { Textarea } from "../components/ui/TextArea";
import { Avatar, AvatarFallback } from "../components/ui/Avatar";
import { EmptyState } from "../components/EmptyState";
import { subscribeToMessages } from "../lib/message-listeners";
import { sendMessage } from "../lib/message-mutations";
import { getInitials } from "../lib/format";
import type { ClientMessage } from "../types/client";
import type { MessageAttachment } from "../types/message";

interface ChatViewProps {
  clientId: string;
  agencyId: string;
}

const MAX_FILES_PER_MESSAGE = 5;
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB

function formatMessageTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateSeparator(date: Date): string {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (isSameDay(date, now)) return "Today";
  if (isSameDay(date, yesterday)) return "Yesterday";

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    // Only show the year when it isn't the current one — no one needs
    // "July 8, 2026" cluttering a same-year thread.
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  }).format(date);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageAttachment(attachment: MessageAttachment): boolean {
  return attachment.contentType.startsWith("image/");
}

export function ChatView({ clientId, agencyId }: ChatViewProps) {
  const profile = useAuthstore((state) => state.profile);

  const [messages, setMessages] = useState<ClientMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [draft, setDraft] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Firebase Auth resolves the signed-in user asynchronously on page
  // load. If Firestore security rules check request.auth, subscribing
  // before that resolves gets rejected with a permission error — and
  // onSnapshot does NOT auto-retry after an error, so the listener would
  // just stay dead until the component remounts. Waiting for
  // onAuthStateChanged here avoids that race.
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, () => {
      setAuthReady(true);
    });
    return () => unsubscribeAuth();
  }, []);

  // This is now a full page rather than a Dialog, so the listener just
  // runs for the lifetime of the component (i.e. while the route is
  // mounted) instead of being gated on an `open` prop.
  useEffect(() => {
    if (!authReady) return;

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
  }, [clientId, authReady]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const incoming = Array.from(fileList);
    const tooBig = incoming.filter((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (tooBig.length > 0) {
      setError(`${tooBig[0].name} is over the 25MB attachment limit.`);
    }

    setPendingFiles((prev) => {
      const combined = [
        ...prev,
        ...incoming.filter((f) => f.size <= MAX_FILE_SIZE_BYTES),
      ];
      return combined.slice(0, MAX_FILES_PER_MESSAGE);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removePendingFile(index: number) {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed && pendingFiles.length === 0) return;

    const user = auth.currentUser;
    if (!user) {
      setError("You must be signed in to send a message.");
      return;
    }

    setError(null);
    setSending(true);
    setUploadProgress(pendingFiles.length > 0 ? 0 : null);
    try {
      await sendMessage(
        { clientId, content: trimmed },
        agencyId,
        {
          uid: user.uid,
          name: profile?.fullName || user.email || "Unknown",
          avatarUrl: user.photoURL,
        },
        pendingFiles,
        (percent) => setUploadProgress(percent),
        // Derived from the signed-in profile, not assumed — this same
        // component renders for both an agency viewing a client's thread
        // and a client viewing their own.
        profile?.accountType === "client" ? "client" : "agency"
      );
      setDraft("");
      setPendingFiles([]);
      // No optimistic push here — the onSnapshot listener above will
      // pick up the new doc and update `messages` on its own.
    } catch {
      setError("Something went wrong sending that message. Please try again.");
    } finally {
      setSending(false);
      setUploadProgress(null);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="taskly-chat-view flex min-h-0 flex-1 flex-col">
      <div className="taskly-chat-view__messages flex-1 space-y-3 overflow-y-auto px-1 py-4">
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
          messages.map((message, index) => {
            const isAgencyMessage = message.sender.type === "agency";
            const isOwnMessage = message.sender.type === (profile?.accountType ?? "agency");
            const previousMessage = index > 0 ? messages[index - 1] : null;
            const showDateSeparator =
              !previousMessage ||
              !isSameDay(previousMessage.createdAt, message.createdAt);

            return (
              <div key={message.uid}>
                {showDateSeparator && (
                  <div className="taskly-chat-view__date flex items-center justify-center py-2">
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      {formatDateSeparator(message.createdAt)}
                    </span>
                  </div>
                )}
                <div
                  className={`taskly-chat-view__row flex gap-2 ${
                    isOwnMessage ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {!isOwnMessage && (
                    <Avatar className="h-7 w-7 shrink-0">
                      <AvatarFallback className="text-xs">
                        {getInitials(message.sender.name)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`flex max-w-[75%] flex-col gap-1 ${
                      isOwnMessage ? "items-end" : "items-start"
                    }`}
                  >
                    {message.content && (
                      <div
                        className={
                          isAgencyMessage
                            ? "taskly-chat-view__bubble is-agency px-3.5 py-2 text-sm"
                            : "taskly-chat-view__bubble is-client px-3.5 py-2 text-sm"
                        }
                      >
                        {message.content}
                      </div>
                    )}

                    {message.attachments && message.attachments.length > 0 && (
                      <div className="flex flex-col gap-1.5">
                        {message.attachments.map((attachment, i) =>
                          isImageAttachment(attachment) ? (
                            <a
                              key={i}
                              href={attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block overflow-hidden rounded-xl border border-border"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={attachment.url}
                                alt={attachment.name}
                                className="max-h-64 w-full object-cover"
                              />
                            </a>
                          ) : (
                            <a
                              key={i}
                              href={attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground hover:bg-muted"
                            >
                              <FileIcon
                                className="h-4 w-4 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span className="min-w-0 flex-1 truncate">
                                {attachment.name}
                              </span>
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {formatFileSize(attachment.sizeBytes)}
                              </span>
                            </a>
                          )
                        )}
                      </div>
                    )}

                    <span className="taskly-chat-view__time px-1 text-xs text-muted-foreground">
                      {formatMessageTime(message.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="taskly-chat-view__error px-1 pb-2 text-sm text-danger">{error}</p>}

      {pendingFiles.length > 0 && (
        <div className="taskly-chat-view__pending-files flex flex-wrap gap-2 px-1 pb-2">
          {pendingFiles.map((file, i) => (
            <div
              key={`${file.name}-${i}`}
              className="taskly-chat-view__pending-file flex items-center gap-1.5 border border-border bg-muted px-2.5 py-1 text-xs text-foreground"
            >
              <FileIcon
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="max-w-[10rem] truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => removePendingFile(i)}
                aria-label={`Remove ${file.name}`}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {uploadProgress !== null && (
        <div className="taskly-chat-view__upload-progress px-1 pb-2 text-xs text-muted-foreground">
          Uploading attachments… {uploadProgress}%
        </div>
      )}

      <div className="taskly-chat-view__composer flex items-end gap-2 pt-3">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
        />
        <Button
          variant="outline"
          size="icon"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending || pendingFiles.length >= MAX_FILES_PER_MESSAGE}
          aria-label="Attach files"
          className="taskly-chat-view__attach"
        >
          <Paperclip className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Textarea
          aria-label="Write a message"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message…"
          className="taskly-chat-view__textarea min-h-10 flex-1 resize-none"
          rows={1}
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={(!draft.trim() && pendingFiles.length === 0) || sending}
          aria-label="Send message"
          className="taskly-chat-view__send"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </div>
    </div>
  );
}
