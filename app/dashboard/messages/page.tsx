// app/dashboard/messages/page.tsx
//
// UPDATED: now delegates to MessagesRouteClient, which branches by
// accountType instead of always rendering the agency inbox.

import { MessagesRouteClient } from "./components/MessagesRouteClient";

export default function MessagesPage() {
  return <MessagesRouteClient />;
}
