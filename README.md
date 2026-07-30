# Taskly

A SaaS client & project management app for agencies — track clients, run
projects, send invoices, and message clients, all from one dashboard.

**Stack:** Next.js (App Router), Firebase (Firestore, Auth, Storage),
TypeScript, Tailwind CSS, shadcn-style UI primitives, Zustand (auth state).

> Confidence key used below: **Confirmed** = full source seen directly.
> **Inferred** = only seen via an import line or a comment referencing it —
> purpose is a reasonable read, not a verified one.

---

## Core data model

Two account types share one `users` collection, distinguished by
`accountType`. Everything else is a top-level collection scoped by
`agencyId` / `clientId` / `projectId` fields — **not** subcollections.

```
users/{uid}
  accountType: "agency" | "client"   — set once at creation, locked after

agencyClients/{relationshipId}       — the agency<->client relationship itself
  agencyId, clientUserId (null until claimed), clientEmail, clientName,
  company, phone, notes, status: "active" | "pending", createdAt,
  updatedAt, activatedAt
  — extension fields (filled in later via Edit Client): address, website,
    timezone, industry, tags

projects/{projectId}
  agencyId, clientId, name, status, priority, progress (manual, no tasks
  system to derive it), dueDate, assignedTeam (denormalized name/avatar
  snapshot, not just a userId), createdAt

invoices/{invoiceId}
  agencyId, clientId, projectId (optional), number (from an atomic
  counter, see below), lineItems, amount (always = sum of lineItems),
  currency, status: "draft" -> "sent" -> "paid", dueDate, issuedDate,
  paidDate, createdAt, updatedAt
  "overdue" is never stored — derived at render time (sent + past due).

notes/{noteId}
  agencyId, clientId, projectId (optional), authorId, authorName,
  authorAvatarUrl, content, attachmentCount, createdAt
  Agency-internal by default; project-scoped notes are the one exception
  a linked client can read (view-only — see Security rules below).

messages/{messageId}
  agencyId, clientId, senderId, senderType: "agency" | "client",
  senderName, senderAvatarUrl, content, attachments (plain array, no
  subcollection), createdAt
  Immutable once created — no update/delete, by design.

agencies/{agencyId}/counters/invoices
  Atomic invoice-number counter, written inside a Firestore transaction
  so two invoices created at the same instant can never collide on a
  number. Not a real "agencies" collection for identity — that's
  users/{uid}; this subcollection only exists for the counter.
```

There is **no separate `clients` collection** — `agencyClients` *is* the
client model. (See "Known gaps / history" — a duplicate `clients`
collection existed briefly by mistake and was removed.)

---

## Security rules

**Confirmed.** Two rules files, each published separately (Firestore
console Rules tab, and Storage console Rules tab — two different tabs,
two different publishes).

### `firestore.rules`
- `users`: any signed-in user can read any doc (open on purpose — this
  is a single-portfolio-piece deployment, not multi-tenant yet, so
  there's no cross-agency client-privacy boundary to enforce today).
  `accountType` is locked after creation. No delete (no account-deletion
  flow exists).
- `agencyClients`: agency reads/writes their own; a client can read their
  own linked doc, or a still-pending doc matching their email (needed for
  self-activation before `clientUserId` is set). Self-activation update
  is restricted to exactly `clientUserId`/`status`/`activatedAt`/`updatedAt`.
- `projects` / `invoices`: agency full control; linked client read-only.
  Each collection has ownership checks keyed to **every field a real
  query in the app actually filters by** (`agencyId`, `clientId`, and —
  for invoices — `projectId` too), not just the "primary" field. This
  matters because Firestore can't verify a `list` query's rule using a
  field the query itself doesn't filter on — it denies the whole request
  rather than falling back to a per-document check.
- `notes`: agency-internal, **except** project-scoped notes, which a
  linked client can read (view-only — create/update/delete stay
  agency-only).
- `messages`: agency and linked client both read/write into their shared
  thread; `senderId`/`senderType` are validated against the real caller
  identity on create. **No update or delete, ever** — a sent message is
  permanent. (This is why attachments must be uploaded and included at
  message-creation time, not patched in via a follow-up update — see
  `message-mutations.ts` below.)
- `agencies/{agencyId}/counters/invoices`: agency-only.

### `storage.rules`
Replaces the default 30-day-expiring placeholder. Two real paths:
- `messages/{agencyId}/{clientId}/{messageId}/{fileName}` — chat
  attachments (including generated invoice PDFs). Read open to any
  signed-in user (a `getDownloadURL()` link already carries its own
  access token, so this doesn't meaningfully change exposure); write
  restricted to the owning agency or linked client.
- `users/{agencyId}/logo/{fileName}` — agency branding logo. Read open to
  any signed-in user; write restricted to that agency.
- Everything else: denied by default. A new upload path needs its own
  `match` block before it'll work — the deny-all fallback isn't a
  placeholder to loosen, it's intentional.

---

## `app/dashboard/layout.tsx` — Root dashboard layout

**Confirmed.** Wraps every route under `/dashboard`. Three jobs:

- **Auth guard.** Tracks whether the Firebase Auth check has actually
  resolved (separate from whether a user exists) so it doesn't
  incorrectly redirect a legitimate signed-in user during the brief
  window `onAuthStateChanged` starts with `null`. Once resolved, redirects
  to `/login` if there's no user. The dashboard shell (sidebar, nav, page
  content) never renders — not even momentarily — for a signed-out
  visitor; a loading spinner shows until the check completes.
- **Sidebar user card.** Real signed-in info instead of mock data: avatar
  photo from `profile.logoUrl` (falling back to initials from
  `profile.fullName`), and email straight from the Firebase Auth user
  object (not the profile doc, since email isn't reliably editable there
  yet).
- **Logout.** Requires confirmation — clicking it opens a dialog
  ("Log out? You'll need to sign in again...") and only calls
  `signOut(auth)` on explicit confirm, then redirects to `/login`.

---

## `app/dashboard/clients/` — Clients list page

**Confirmed** (from the feature's own README).

```
clients/
├── page.tsx                # Main Clients page (data + layout orchestration)
├── ClientStats.tsx          # Stat cards: total / active / pending / revenue
├── ClientSearch.tsx         # Search input + status filter + sort dropdown
├── ClientTable.tsx          # Desktop table + mobile card list
├── ClientStatusBadge.tsx    # "Active" / "Pending" pill
├── AddClientModal.tsx       # Form modal for adding a new client
├── EmptyClientsState.tsx    # Empty state shown when there are zero clients
├── ToastStake.tsx           # Toast notification stack
├── hooks/
│   └── useToast.ts          # Toast state management hook
├── lib/
│   ├── clients.ts           # LEGACY, UNUSED — old standalone-client Firestore calls
│   └── clientFormSchema.ts  # Zod schema + types for the Add Client form
├── types/
│   └── client.ts             # UI-facing `Client` type (legacy, still used for display)
└── services/
    └── agencyClients.ts      # All real Firestore logic for agency-client relationships
        (createAgencyClientRelationship, activatePendingRelationships,
        subscribeToAgencyClients, getAgencyClients, updateAgencyClient,
        deleteAgencyClient)
```

The page and its components stay purely presentational — all Firestore
access goes through `services/agencyClients.ts`. `createAgencyClientRelationship`
looks up `users` by email at creation time to decide `active` vs `pending`
synchronously; `activatePendingRelationships` runs on every
`onAuthStateChanged` event and batch-activates any pending relationship
matching the signed-in user's email (errors are swallowed/logged, never
thrown, so a background hiccup can't block someone from logging in).

**Composite index required:** `agencyClients (clientEmail Asc, status Asc)`
for the pending-activation query.

---

## `app/dashboard/clients/[clientsUid]/` — Single client profile

**Confirmed** (from the feature's own README).

```
[clientsUid]/
├── page.tsx                       # Thin server shell — passes clientUid down
├── chat/
│   ├── page.tsx                   # Thin server shell, same pattern
│   ├── ChatPageClient.tsx         # Fetches client identity, renders header + ChatView
│   └── ChatView.tsx               # Message list + composer, file attachments
├── components/
│   ├── ClientProfileClient.tsx    # Owns all page state; fetches client-side
│   ├── ClientHeader.tsx           # Avatar, contact info, status badge, actions
│   ├── ClientSummaryCards.tsx     # KPI cards
│   ├── ClientProfileTabs.tsx      # Tab shell
│   ├── ClientOverview.tsx         # Overview tab
│   ├── ClientProjectsTable.tsx    # Projects tab
│   ├── ClientInvoicesTable.tsx    # Invoices tab
│   ├── ClientActivityTab.tsx      # Activity tab shell
│   ├── ClientActivityTimelineList.tsx # Shared timeline list (also used by Overview)
│   ├── ClientNotes.tsx            # Notes tab: add/view internal notes
│   ├── ClientSidebar.tsx          # Health score, quick contact, deadlines, recent files
│   ├── ClientProfileSkeleton.tsx  # Loading state, mirrors the real layout
│   ├── EditClientDialog.tsx       # Edit Client modal
│   ├── CreateProjectDialog.tsx    # Create Project modal
│   ├── CreateInvoiceDialog.tsx    # Create Invoice modal
│   ├── EmptyState.tsx             # Shared empty-state component
│   └── ui/                        # Local shadcn-style primitives
├── types/
│   ├── client.ts                  # UI-facing types (Client, ClientProject, Invoice, ClientNote, ClientMessage)
│   ├── agency-client.ts           # Real Firestore doc shape for `agencyClients`
│   ├── agency.ts                  # AgencyDocument/AgencyBranding types — backs
│   │                                # get-agency-branding.ts and agency-mutations.ts
│   ├── project.ts                 # Real Firestore doc shape for `projects`
│   ├── note.ts                    # Real Firestore doc shape for `notes`
│   ├── message.ts                 # Real Firestore doc shape for `messages` + MessageAttachment
│   └── invoice.ts                 # Real Firestore doc shape for `invoices`
└── lib/
    ├── get-client-profile.ts      # Real read: client + projects + invoices + notes + files
    ├── get-client-basic.ts        # Lightweight client-identity read, used by the chat route
    ├── get-client-files.ts        # Derives "recent files" from message attachments
    ├── get-agency-branding.ts     # Real read: agency name/logo/contact for branding
    ├── get-lifetime-revenue.ts    # Computes true lifetime + last-year revenue from actual
    │                                # paid invoices, rather than the denormalized (and never
    │                                # updated) `revenue` field on each agencyClients doc —
    │                                # powers the Clients list page's stat card
    ├── firestore-mappers.ts       # Converts raw Firestore docs -> UI types (mapProjectDoc,
    │                               # mapInvoiceDoc, mapNoteDoc, mapMessageDoc, mapAgencyClientDoc)
    ├── derive.ts                  # projectProgress/financials calculations (computeFinancials)
    ├── derive-activity.ts         # Derives the Activity timeline from projects/invoices/notes
    ├── client-mutations.ts        # updateClient — real write
    ├── agency-mutations.ts        # updateAgencyBranding — writes agency/client profile fields
    │                                # (name -> fullName, address, phone, website, logo) to
    │                                # users/{uid} via setDoc+merge (works even if the doc has
    │                                # never been touched by this flow before), plus the
    │                                # Storage logo/avatar upload. Powers the Settings page for
    │                                # both account types.
    ├── project-mutations.ts       # createProject — real write
    ├── note-mutations.ts          # createNote — real write
    ├── invoice-mutations.ts       # createInvoice / sendInvoice / markInvoiceAsPaid /
    │                               # updateDraftInvoice — real writes, atomic invoice-number counter
    ├── invoice-helpers.ts         # getInvoiceDisplayStatus, calculateInvoiceTotal
    ├── message-mutations.ts       # sendMessage — writes the message doc (with its Storage-
    │                               # uploaded attachments already resolved) + generates the
    │                               # doc ID up front so uploads can be keyed to it before the
    │                               # doc is created, since messages can never be updated after
    ├── message-listeners.ts       # subscribeToMessages — live onSnapshot listener
    ├── invoice-pdf.ts             # generateInvoicePdf — async, builds the invoice PDF file
    ├── team-directory.ts         # MOCK — no real members collection yet
    ├── permissions/
    │   └── client-permissions.ts # MOCK — hardcoded true/false today
    └── format.ts                  # Currency/date/initials formatting helpers
```

**Why fetching happens client-side, not in `page.tsx`:** a Server
Component has no access to the browser's Firebase Auth session, so any
Firestore read from `page.tsx` looks unauthenticated to security rules
regardless of how permissive they are. `ClientProfileClient` fetches in
a `useEffect` where the real session exists; `page.tsx` stays a thin
shell.

**Auth-timing guard:** both the message listener and the profile fetch
wait on `profile?.uid` (i.e. `onAuthStateChanged` having resolved) before
querying — firing a read before the auth listener resolves can be
silently denied, and `onSnapshot` doesn't auto-retry after an error.

---

## `app/dashboard/settings/` — Agency & client profile settings

**Confirmed.** One route, one page, branches on `profile.accountType`
rather than having separate agency/client settings pages.

```
settings/
├── page.tsx                  # Thin server shell
└── components/
    └── SettingsClient.tsx    # Fetches via get-agency-branding.ts, saves via
                                # agency-mutations.ts. Agency sees the full branding
                                # form (name, logo, address, email [locked], phone,
                                # website — "this appears on invoices"). Client sees a
                                # reduced version (name, avatar photo, email [locked],
                                # phone — no address/website, "visible to your agency").
                                # The save call omits address/website entirely for
                                # clients rather than sending blank strings, so a
                                # client's user doc never picks up fields it has no
                                # use for.
```

---

## `app/dashboard/calendar/` — Calendar

**Confirmed** (UI components). Note: the fetch function powering this
(`get-calendar-events.ts`) is documented separately under
`app/dashboard/lib/` below — it was surfaced there during debugging and
is left as-is here rather than duplicated.

```
calendar/
├── page.tsx                  # Thin server shell
└── components/
    ├── CalendarClient.tsx    # Owns the currently-viewed month, fetches events,
    │                          # month navigation (prev/next/Today), color legend
    └── CalendarGrid.tsx      # Custom month-grid rendering (6-week grid, dimmed
                                # leading/trailing days from adjacent months). Event
                                # chips color-coded: blue for project deadlines, amber
                                # for invoice due dates, red for anything overdue —
                                # reusing the same "derived, not stored" overdue logic
                                # as the invoices feature. Clicking a chip navigates to
                                # the project (or client, if an invoice has no linked
                                # project).
```

---

## `app/dashboard/projects/` — Projects list page

**Confirmed.** Agency-wide list, separate from the single-project detail
page below.

```
projects/
├── page.tsx                       # Thin server shell
├── components/
│   ├── ProjectsListClient.tsx     # Fetches via get-projects-list.ts, owns loading/error
│   │                                # state, composes the KPI cards + table
│   ├── ProjectsSummaryCards.tsx   # KPI cards: Total Projects / In Progress / Completed /
│   │                                # Overdue (computed client-side from the fetched list)
│   └── ProjectsTable.tsx          # Searchable (project or client name) / filterable
│                                    # (status, priority) / sortable (click column headers)
│                                    # table. Client name is denormalized onto each row.
│                                    # Row click navigates to that project's detail page.
└── lib/
    └── get-projects-list.ts       # Fetches every project for the agency, then batch-joins
                                     # client names via a single `in`-query over the distinct
                                     # clientIds involved (chunked at 30, Firestore's `in`
                                     # cap) — not a lookup per row.
```

---

## `app/dashboard/projects/[projectsUid]/` — Single project detail

**Confirmed**, except where marked inferred.

```
[projectsUid]/
├── components/
│   ├── ProjectDetailClient.tsx    # Owns page state; same fetch/auth-timing pattern as
│   │                               # ClientProfileClient; wires handleSendInvoice
│   ├── ProjectHeader.tsx          # INFERRED — breadcrumb/header using {project, client}
│   ├── ProjectStatusCard.tsx      # INFERRED — status/progress display + edit (agency-only)
│   ├── ProjectTeamCard.tsx        # Assigned-team list; add/remove is agency-only
│   │                               # (STUBBED: manual name entry only, no real user directory —
│   │                               # userId is a `manual:<uuid>` placeholder pending an
│   │                               # employee/role system)
│   ├── ProjectCommentsCard.tsx    # Project-scoped notes/comments; posting is agency-only —
│   │                               # a linked client can view but the input is hidden for them
│   └── ProjectFinancialsCard.tsx  # This project's invoices + financials; New Invoice/Send
│                                   # buttons are agency-only, client sees read-only
└── lib/
    ├── get-agency-project-profile.ts # Real read: one project + client ref + this project's
    │                                   # invoices/notes (filtered by projectId, not clientId)
    ├── add-project-comment.ts        # Real write to `notes`, projectId set, agencyId required
    │                                   # by the create rule
    └── update-project-team.ts        # INFERRED — real write for assignedTeam (add/remove)
```

`get-agency-project-profile.ts` financial data is computed from this
project's own invoices only (`computeFinancials`, shared with the client
page). The client ref returned also carries `email`/`phone`/`address` now
(pulled from the same `agencyClients` doc as name/company), needed so
`sendInvoiceViaChat` has enough for the invoice PDF's billing header.

---

## `app/dashboard/invoices/[invoicesUid]/` — Invoice actions

**Partially confirmed** — only `send-invoice-via-chat.ts` has been seen
directly; the rest of this folder (an invoice detail page, presumably
`InvoiceActionsCard`) is referenced but not yet reviewed.

```
[invoicesUid]/
└── lib/
    └── send-invoice-via-chat.ts   # Orchestrates "send": fetch agency branding ->
                                     # generateInvoicePdf() -> sendMessage() (posts the PDF
                                     # into the agency<->client chat) -> sendInvoice() (flips
                                     # draft -> sent, stamps issuedDate). No Firestore writes
                                     # live in this file itself — pure orchestration.
```

---

## `app/dashboard/lib/` — Dashboard overview (agency + client)

**Confirmed.**

```
dashboard/lib/
├── get-dashboard-overview.ts        # Agency-side dashboard. One fetch per collection
│                                     # (agencyClients, projects, invoices, conversations,
│                                     # recent files), every stat card/activity/sparkline
│                                     # derived from that shared data. Notes are deliberately
│                                     # excluded from this feed (ClientNote has no agencyId —
│                                     # an agency-wide feed would need a fan-out query across
│                                     # every client's notes).
├── get-client-dashboard-overview.ts # Client-side counterpart. profile.uid for a client is
│                                     # NOT an agencyId — the real agencyId/relationship id
│                                     # has to be resolved first. Returns the same
│                                     # DashboardOverview shape so page.tsx's render logic
│                                     # doesn't need to branch. Notes are NOT included here
│                                     # either — kept agency-internal by product decision, not
│                                     # a cost tradeoff like the agency-wide feed.
├── dashboard-adapters.ts             # INFERRED — adaptServiceClientToDashboardClient,
│                                     # adaptActivityItem, adaptConversationToMessageItem,
│                                     # adaptInvoiceToPaymentItem, adaptFileToDocumentItem,
│                                     # getLastNMonthBuckets, formatRelativeTime, initials
├── get-recent-agency-files.ts        # INFERRED — agency-wide recent-files list (parallel to
│                                     # get-client-files.ts, but agency-scoped)
└── get-calendar-events.ts            # INFERRED (NOT YET REVIEWED) — surfaced a "Missing or
                                      # insufficient permissions" error during this session
                                      # that was never actually diagnosed; check this before
                                      # assuming it's fixed.
```

`get-dashboard-overview.ts` stat-card sparklines: client-count and
revenue are genuinely accurate historical reconstructions (immutable
`createdAt`/`paidDate`), but active-project-count and pending-invoice
sparklines are labeled proxies ("created per month" / "due per month")
since neither `ProjectDocument` nor `InvoiceDocument` tracks status
history — only current status is knowable.

---

## `app/dashboard/messages/` — Agency-side conversations list

**Inferred / not yet reviewed.**

```
messages/
└── lib/
    └── get-conversations-list.ts   # INFERRED — powers the agency dashboard's message
                                      # preview card; not yet reviewed directly
```

---

## `app/lib/` — Shared app-level code

**Partially confirmed.**

```
app/lib/
├── firebase/
│   └── client.ts                   # Firebase app/auth/db initialization (confirmed, used
│                                     # by every Firestore call in the app)
└── store/
    └── authStore.ts                # INFERRED — Zustand store holding the signed-in user's
                                      # profile (uid, email, fullName, accountType,
                                      # companyName?, teamSize? — no avatar field exists yet)
```

---

## Rules-related design decisions made this session (worth remembering)

- **`users` read access is intentionally open** to any signed-in user —
  a deliberate simplification for this portfolio-piece stage, not an
  oversight. Revisit once team-collaboration / multi-agency features
  make a real client-privacy boundary matter.
- **`notes` are agency-internal, except project-scoped notes on the
  project-detail page**, which a linked client can view (never
  create/update/delete). This is a narrower carve-out than "clients can
  read notes" generally — client-side dashboard activity feeds
  deliberately still exclude notes entirely.
- **`messages` are immutable by design.** Any flow that attaches files
  must resolve the attachment upload *before* writing the message doc
  (generate the doc ID up front, upload, then create once) — there is no
  update path to patch attachments in afterward.
- **Firestore `list` queries can only be proven against fields the query
  itself filters by.** Any collection queried by more than one field
  shape across the app (e.g. `invoices` queried by `clientId` on one page
  and by `projectId` on another) needs an ownership-check disjunct for
  *each* shape, not just the "obvious" one — this was the root cause of
  most of the permission errors debugged this session.

---

## Known gaps / open decisions (carried over + updated)

- **A duplicate `clients` collection/service existed briefly** —
  `clients-service.ts` + `types/client.ts`'s `ClientDocument`/`NewClientInput`
  — from an earlier scaffolding pass that never got wired to the real
  `agencyClients` model. It's been corrected; the legacy `lib/clients.ts`
  in the clients-list feature is separately still present but unused (see
  that folder's own notes).
- **`address` field** collected in the Add Client form isn't part of the
  `agencyClients` schema and isn't saved anywhere yet.
- **`accountManager` and `healthScore`** (shown in the client sidebar)
  have no home in Firestore yet — still mock/undefined in practice.
- **Activity attribution on projects/invoices is generic** — neither
  `ProjectDocument` nor `InvoiceDocument` stores who created them, so
  those Activity entries fall back to a generic "Agency Team" actor.
- **"View", "Download PDF", "Export"** on invoices (outside the
  send-via-chat flow) are inert placeholders.
- **Team assignment** (`ProjectTeamCard`) is manual-entry only — no real
  members/employee-account system exists yet.
- **`getSearchIndex` (Navbar) and `getCalendarEvents`** both threw
  permission errors during this session's debugging pass and were never
  actually traced to a root cause — check these before assuming the
  rules overhaul covers them.
- **Storage rules cover only two confirmed upload paths** (`messages/...`
  and `users/{agencyId}/logo/...`). Any other upload path (project files,
  avatars, etc.) will hit the deny-all fallback until it gets its own
  `match` block.