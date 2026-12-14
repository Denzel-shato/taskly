"use client";

// app/dashboard/messages/components/ChatAgencyHeader.tsx
//
// Client-only. Mirrors the "who am I talking to" context the agency
// side's chat header already shows (client name/info) — this shows the
// agency's name/logo instead, since a client's ChatView otherwise has
// no header at all, just the compact message thread. Reuses
// getAgencyBranding (same function powering the invoice PDF letterhead
// and the hero section's logo) — no new data source.

import { useEffect, useState } from "react";
import { getAgencyBranding } from "../../clients/[clientsUid]/lib/get-agency-branding";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ChatAgencyHeader({ agencyId }: { agencyId: string }) {
  const [name, setName] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    getAgencyBranding(agencyId)
      .then((branding) => {
        if (cancelled) return;
        setName(branding.name);
        setLogoUrl(branding.logoUrl);
      })
      .catch((err) => {
        console.error("[ChatAgencyHeader] getAgencyBranding failed:", err);
        if (cancelled) return;
        setName("Your agency");
      });

    return () => {
      cancelled = true;
    };
  }, [agencyId]);

  return (
    <div className="taskly-chat-agency-header flex items-center gap-2.5 border-b border-border px-1 pb-3">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name ?? ""} className="h-8 w-8 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-[var(--taskly-rule)] bg-[var(--taskly-paper)] text-[11px] font-semibold text-[var(--taskly-ink)]">
          {name ? initials(name) : ""}
        </span>
      )}
      <span className="truncate text-sm font-medium text-foreground">
        {name ?? "Loading…"}
      </span>
    </div>
  );
}