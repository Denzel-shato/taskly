// app/dashboard/projects/page.tsx
//
// ASSUMPTION: this was previously a thin wrapper directly rendering
// ProjectsListClient, matching the shape of every other list page.tsx
// in this codebase — I've only ever seen ProjectsListClient.tsx itself,
// never this file. Now delegates to ProjectsRouteClient, which branches
// by accountType instead of always rendering the agency list.

import { ProjectsRouteClient } from "./components/ProjectsRouteClient";

export default function ProjectsPage() {
  return <ProjectsRouteClient />;
}
