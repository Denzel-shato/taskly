# Phase 5 — agency workspace

Status: implementation complete; ready for review. The branch workflow is green and the generated desktop/mobile screenshots have been reviewed.

## Scope

This phase applies the approved Phase 2 visual direction to the agency-facing workspace overview, client list and project list. The public landing page is intentionally unchanged. It will be expanded after the full product redesign, when genuine screenshots of the redesigned features and both role-specific workspaces are available.

## Agency dashboard

The dashboard is rebuilt around existing DashboardOverview data. It presents:
- Total clients.
- Active/upcoming projects.
- Revenue paid month-to-date.
- Sent invoices awaiting payment.
- Recent client relationships.
- Recent activity.
- Latest conversations.
- Invoice activity.
- Recent shared files.

No historical chart or percentage delta is invented. The current data model does not retain enough status history to reconstruct historical active-project or pending-invoice counts. The existing data loader and its derivations remain unchanged. Invoice states are displayed as paid or pending according to the existing invoice mapping.

## Client list

The list keeps its existing real-time Firestore subscription, client creation handler, status filter, sorting, search, lifetime revenue query and toast handling. The UI changes include a clearer page heading, restrained metrics, consistent filters, improved loading feedback, a responsive client table/list, and a labelled add-client dialog. Client metric values display correctly when reduced motion is preferred.

## Project list

The list keeps its existing getProjectsList loader, project status/priority filtering, sorting, progress values and project detail navigation. The UI changes include consistent page hierarchy, summary cards, clearer table controls and a mobile project-card layout that avoids horizontal table scrolling.

## Boundaries

No Firebase rules, Firestore schema, services, hooks, mutations, business calculations or role permissions were changed. No invoice or messaging workflows were changed. Client-portal screens are intentionally deferred to their dedicated phase. No production deployment or Firebase project changes.

## Verification

The Phase 5 workflow passed on the final implementation commit: lint-debt baseline, TypeScript, unit tests, invoice PDF samples, production build, Firestore emulator rules tests and the Playwright browser/accessibility suite. The browser suite completed **55 tests successfully**.

The authenticated emulator suite captures agency dashboard, client list and project list at 1440×900 and 390×844 in both light and dark themes. It exercises client filters and the add-client dialog, project search/status filters, mobile project cards, dashboard navigation, command search and logout confirmation. The reduced-motion client metric value and horizontal overflow checks are included.

The public landing page remains untouched by this phase. Its longer product walkthrough and real feature screenshots remain scheduled for after the workspace redesign is complete.
