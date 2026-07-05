// components/clients/ClientInfoCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import type { Client } from "../types/client";

interface ClientInfoCardProps {
  client: Client;
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">
        {value || "—"}
      </span>
    </div>
  );
}

export function ClientInfoCard({ client }: ClientInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Client Information</CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-border">
        <InfoRow label="Name" value={client.name} />
        <InfoRow label="Company" value={client.company} />
        <InfoRow label="Email" value={client.email} />
        <InfoRow label="Phone" value={client.phone} />
        <InfoRow label="Address" value={client.address} />
        <InfoRow label="Website" value={client.website} />
        <InfoRow label="Timezone" value={client.timezone} />
        <InfoRow label="Industry" value={client.industry} />
        {client.notes && (
          <div className="pt-3">
            <p className="mb-1 text-sm text-muted-foreground">Notes</p>
            <p className="text-sm leading-relaxed text-foreground">
              {client.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
