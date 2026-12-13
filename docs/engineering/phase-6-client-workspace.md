# Phase 6 — client workspace

Status: implementation in progress  
Base: `redesign/phase-5-agency-workspace`

## Objective

Apply the approved Taskly design direction to the client-facing workspace so it feels like the same considered product as the redesigned agency workspace. The client experience should be clear, calm and useful on desktop and mobile, without gradients, oversized decorative hero artwork or card-heavy visual noise.

## In-scope screens

- Client dashboard overview.
- Client project list.
- Client project detail.
- Client-to-agency conversation.
- Client profile settings.
- Dashboard previews for recent activity, shared files, project deadlines and agency contact.

The public landing page remains deferred until both workspaces are complete.

## Existing behaviour to preserve

- Existing Firebase Auth and profile loading.
- `getClientDashboardOverview` and the existing client relationship resolver.
- Existing project list and project detail data loaders.
- Existing project status/progress and team read-only behaviour for clients.
- Existing comment visibility/posting rules.
- Existing chat listener, message send flow, attachment validation/upload and sender-type handling.
- Existing settings save/upload behaviour.
- Existing role-based navigation and permissions. Clients continue to see Home, Projects, Messages and Settings only; Documents, Calendar and Invoices are not added to client navigation.
- Existing empty, loading, error and no-agency-relationship states.

## Data and permission boundaries

No Firestore schema, rules, service, mutation, role permission, business calculation or auth changes are intended in this visual phase. Use existing records only; do not invent historical progress, activity, read receipts, due dates or contact details.

The current project detail loader also fetches project-linked invoices and displays a read-only financial summary to clients, while the standalone Invoices route remains hidden by client RBAC. This existing behaviour is recorded for product-owner review; Phase 6 will not silently broaden or narrow invoice access.

The client dashboard has a recent shared-files preview, but the standalone Documents route remains agency-only. No client Documents or Calendar navigation is introduced.

## Visual direction

- Reuse the Phase 2 typography, colour tokens, focus treatment and spacing language.
- Use restrained borders, ruled lists, clear section labels and tabular figures.
- Keep the client’s project and next-deadline context prominent.
- Use the same light/dark token system and mobile-safe bottom navigation.
- Keep animation subtle and honour reduced-motion preferences.
- Prefer real content and helpful empty states over decorative placeholders.

## Verification

The authenticated emulator suite must cover client dashboard, projects list, project detail, messages and settings at desktop and mobile sizes in both themes. Keep role checks, relationship isolation, attachment flows and existing agency screens intact. Review the generated screenshots, run the complete lint baseline, TypeScript, unit, PDF, production build, Firestore emulator and browser/accessibility checks. No production deployment or Firebase project changes.
