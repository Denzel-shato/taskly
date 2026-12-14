"use client";

// app/dashboard/documents/components/DocumentsClient.tsx
//
// Agency-wide view of every file attachment sent through any client's
// chat thread. Same auth-timing guard as ProjectDetailClient /
// ClientProfileClient: waits for profile.uid before querying, since
// Firestore reads fired before the auth listener resolves come back
// empty or permission-denied.
//
// Filtering (by kind, by client) is done client-side over the already-
// fetched list rather than as separate queries — same reasoning as the
// sort in get-all-attachments.ts: this is a flat list, not paginated,
// so there's nothing to gain from re-querying per filter change.

import { useEffect, useMemo, useState } from "react";
import { FileText, File as FileIcon } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getAllAttachments } from "../lib/get-all-attachments";
import type { DocumentAttachment } from "../types";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";

function getKind(contentType: string): "image" | "pdf" | "other" {
  if (contentType.startsWith("image/")) return "image";
  if (contentType === "application/pdf") return "pdf";
  return "other";
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

const KIND_FILTERS = [
  { value: "all", label: "All" },
  { value: "image", label: "Images" },
  { value: "pdf", label: "PDFs" },
  { value: "other", label: "Other" },
] as const;

type KindFilter = (typeof KIND_FILTERS)[number]["value"];

function DocumentsSkeleton() {
  return (
    <div className="taskly-agency-document-grid grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-40 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function DocumentsClient() {
  const profile = useAuthstore((state) => state.profile);

  const [attachments, setAttachments] = useState<DocumentAttachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [clientFilter, setClientFilter] = useState<string>("all");

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    getAllAttachments(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setAttachments(result);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[DocumentsClient] getAllAttachments failed:", err);
        if (cancelled) return;
        setError("Couldn't load documents. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  const clients = useMemo(() => {
    const map = new Map<string, string>();
    attachments.forEach((a) => map.set(a.clientUid, a.clientName));
    return Array.from(map.entries());
  }, [attachments]);

  const filtered = useMemo(() => {
    return attachments.filter((a) => {
      if (kindFilter !== "all" && getKind(a.contentType) !== kindFilter) {
        return false;
      }
      if (clientFilter !== "all" && a.clientUid !== clientFilter) {
        return false;
      }
      return true;
    });
  }, [attachments, kindFilter, clientFilter]);

  if (loading) {
    return (
      <div className="taskly-agency-route taskly-agency-documents mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="taskly-agency-list-header"><div><p className="taskly-eyebrow">Shared workspace</p><h1>Documents</h1><p>Files shared across client conversations, kept close to the work.</p></div></header>
        <DocumentsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="taskly-agency-route taskly-agency-documents mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-documents mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="taskly-agency-list-header">
        <div>
          <p className="taskly-eyebrow">Shared workspace</p>
          <h1>Documents</h1>
          <p>Files shared across client conversations, kept close to the work.</p>
        </div>
        <div className="taskly-agency-document-filters flex flex-wrap items-center gap-2">
          {KIND_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setKindFilter(f.value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                kindFilter === f.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}

          {clients.length > 0 ? (
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="rounded-full border border-border bg-transparent px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <option value="all">All clients</option>
              {clients.map(([uid, name]) => (
                <option key={uid} value={uid}>
                  {name}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      </header>

      {filtered.length === 0 ? (
        <p className="py-24 text-center text-sm text-muted-foreground">
          {attachments.length === 0
            ? "No files have been shared in any chat yet."
            : "No files match this filter."}
        </p>
      ) : (
        <div className="taskly-agency-document-grid grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((a) => {
            const kind = getKind(a.contentType);
            return (
              <a
                key={a.id}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Card className="taskly-agency-document-card h-full transition-colors hover:border-foreground/30">
                  <CardContent className="flex h-full flex-col gap-3 p-4">
                    <div className="taskly-agency-document-preview flex h-24 w-full items-center justify-center overflow-hidden rounded-md bg-muted">
                      {kind === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.url}
                          alt={a.name}
                          className="h-full w-full object-cover"
                        />
                      ) : kind === "pdf" ? (
                        <FileText
                          className="h-8 w-8 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileIcon
                          className="h-8 w-8 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <p
                        className="truncate text-sm font-medium"
                        title={a.name}
                      >
                        {a.name}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="truncate">{a.clientName}</span>
                        <span>{formatSize(a.sizeBytes)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(a.createdAt)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
