// app/dashboard/documents/page.tsx
//
// No dynamic segment, no server-side permission computation needed here
// (unlike the client profile page, which passes a `permissions` prop
// down) — Documents is agency-scoped, not per-client, so there's nothing
// route-param-dependent to resolve before rendering.

import { DocumentsClient } from "./components/DocumentsClient";

export default function DocumentsPage() {
  return <DocumentsClient />;
}
