# Phase 5 — agency workspace

Status: implementation batch prepared for review.

## Scope

This phase applies the approved Phase 2 visual direction to the agency-facing workspace overview, client list and project list. The public landing page is intentionally unchanged. It will be expanded after the full product redesign, when genuine screenshots of the redesigned features and both role-specific workspaces are available.

## Agency dashboard

The dashboard is rebuilt around existing DashboardOverview data. It presents:
- Total clients.
- Active/upcoming projects.
- Revenue paid month-to-date.
- Invoices in the sent state awaiting payment.
- Recent client relationships.
- Recent activity.
- Latest conversations.
- Invoice activity.
- Recent shared files.

No historical chart or percentage delta is invented. The current data model does not retain enough status history to reconstruct historical active-project or pending-invoice counts. The existing data loader and its derivations remain unchanged.

## Client list

The list keeps its existing real-time Firestore subscription, client creation handler, status filter, sorting, search, lifetime revenue query and toast handling. The UI changes include a clearer page heading, restrained metrics, consistent filters, improved loading feedback, a responsive client table/list, and a labelled add-client dialog.

## Project list

The list keeps its existing getProjectsList loader, project status/priority filtering, sorting, progress values and project detail navigation. The UI changes include consistent page hierarchy, summary cards, clearer table controls and a mobile project-card layout that avoids horizontal table scrolling.

## Boundaries

No Firebase rules, Firestore schema, services, hooks, mutations, business calculations or role permissions were changed. No invoice or messaging workflows were changed. Client-portal screens are intentionally deferred to their dedicated phase. No production deployment or Firebase project changes.

## Verification

The CI workflow runs TypeScript, lint-debt baseline, unit tests, PDF samples, production build, Firestore emulator rules tests and Playwright browser tests. The authenticated emulator suite captures agency dashboard, client list and project list at 1440×900 and 390×844 in both light and dark themes. It also exercises client filters and the add-client dialog, project search/status filters, mobile project cards, command search and logout confirmation.

The Phase 4 baseline was green before this batch. Phase 5 is not complete until the new branch's full workflow is green and the resulting screenshots have been reviewed.
