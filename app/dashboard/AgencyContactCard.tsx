// app/dashboard/AgencyContactCard.tsx
//
// Client-only. Small contact card so a client knows who they're working
// with and how to reach them outside of chat. Reuses the same
// AgencyBranding data already fetched for the invoice PDF letterhead and
// the hero section's logo — no new data source.

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./clients/[clientsUid]/components/ui/Card";
import type { AgencyContact } from "./lib/get-dashboard-overview";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AgencyContactCard({
  agency,
}: {
  agency: AgencyContact;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Agency</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          {agency.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={agency.logoUrl}
              alt={agency.name}
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[12px] font-semibold text-white">
              {initials(agency.name)}
            </span>
          )}
          <span className="truncate text-sm font-medium text-foreground">
            {agency.name}
          </span>
        </div>

        <div className="space-y-1.5 text-sm">
          {agency.email ? (
            <a
              href={`mailto:${agency.email}`}
              className="block truncate text-muted-foreground hover:text-foreground"
            >
              {agency.email}
            </a>
          ) : null}
          {agency.phone ? (
            <a
              href={`tel:${agency.phone}`}
              className="block truncate text-muted-foreground hover:text-foreground"
            >
              {agency.phone}
            </a>
          ) : null}
          {agency.website ? (
            <a
              href={agency.website}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-muted-foreground hover:text-foreground"
            >
              {agency.website}
            </a>
          ) : null}
          {!agency.email && !agency.phone && !agency.website ? (
            <p className="text-muted-foreground">
              Message them directly from the Messages tab.
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
