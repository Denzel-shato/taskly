// app/dashboard/clients/[clientUid]/not-found.tsx
//
// Rendered when getClientProfile(clientUid) returns null (page.tsx calls
// notFound()). Kept on-brand rather than falling back to a generic 404.

import Link from "next/link";
import { UserX } from "lucide-react";
import { Button } from "./components/ui/Button";

export default function ClientNotFound() {
  return (
    <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6 lg:px-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <UserX className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">Client not found</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          This client doesn&apos;t exist or you may not have access to it.
        </p>
      </div>
      <Button asChild size="sm" className="mt-2">
        <Link href="/dashboard/clients">Back to Clients</Link>
      </Button>
    </div>
  );
}