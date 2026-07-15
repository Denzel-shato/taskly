// app/dashboard/projects/page.tsx
//
// Thin shell — no data fetching here. Same reasoning as the client
// profile route: a Server Component can't carry the browser's Firebase
// Auth session, so the actual fetch happens in ProjectsListClient.

import { ProjectsListClient } from "./components/ProjectsListClient";

export default function ProjectsPage() {
  return <ProjectsListClient />;
}
