// app/dashboard/clients/[clientUid]/loading.tsx
//
// Automatically rendered by Next.js while the Server Component in page.tsx
// awaits getClientProfile(). Matches page.tsx's container so there's no
// layout shift when the real content mounts.

import { ClientProfileSkeleton } from "./components/ClientProfileSkeleton";


export default function Loading() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <ClientProfileSkeleton />
    </div>
  );
}