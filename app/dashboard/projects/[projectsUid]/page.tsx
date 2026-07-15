// app/dashboard/projects/[projectsUid]/page.tsx
//
// ASSUMPTION: `params` is typed as a Promise, matching the Next.js
// App Router convention where dynamic params must be awaited. If your
// Next version predates that (params passed as a plain object), drop
// the `Promise<...>` wrapper and the `await`.

import { ProjectDetailClient } from "./components/ProjectDetailClient";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectsUid: string }>;
}) {
  const { projectsUid } = await params;
  return <ProjectDetailClient projectUid={projectsUid} />;
}
