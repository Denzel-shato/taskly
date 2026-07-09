# Client Profile — `dashboard/clients/[clientsUid]`

The main profile page for a single client inside Taskly. This is where an
agency views everything about one client relationship: contact info,
projects, invoices, notes, messages, and activity — and takes action on
all of it (edit the client, spin up a project, bill them, message them,
leave internal notes).

## Folder structure

```
app/dashboard/clients/[clientsUid]/
├── page.tsx                     # Thin server shell — passes clientUid down, no data fetching
├── chat/                        # Full-page messaging route (see "Messaging" below)
│   ├── page.tsx                 # Thin server shell, same pattern as the parent page.tsx
│   ├── ChatPageClient.tsx       # Fetches client identity, renders header + ChatView
│   └── ChatView.tsx             # Message list + composer, with file attachments
├── components/
│   ├── ClientProfileClient.tsx  # Owns all page state; fetches data client-side
│   ├── ClientHeader.tsx         # Avatar, contact info, status badge, actions
│   ├── ClientSummaryCards.tsx   # KPI cards (projects, revenue, outstanding, etc.)
│   ├── ClientProfileTabs.tsx    # Tab shell — composes the 5 tab panels below
│   ├── ClientOverview.tsx       # Overview tab: info card, progress, financials
│   ├── ClientProjectsTable.tsx  # Projects tab: searchable/filterable/sortable table
│   ├── ClientInvoicesTable.tsx  # Invoices tab: draft/sent/paid lifecycle
│   ├── ClientActivityTab.tsx    # Activity tab shell — card, header, empty state
│   ├── ClientActivityTimelineList.tsx # Shared timeline list (also used by Overview)
│   ├── ClientNotes.tsx          # Notes tab: add/view internal notes
│   ├── ClientSidebar.tsx        # Health score, quick contact, deadlines, recent files
│   ├── ClientProfileSkeleton.tsx# Loading state, mirrors the real layout
│   ├── EditClientDialog.tsx     # Edit Client modal
│   ├── CreateProjectDialog.tsx  # Create Project modal
│   ├── CreateInvoiceDialog.tsx  # Create Invoice modal — line items, auto-total
│   ├── EmptyState.tsx           # Shared empty-state component
│   └── ui/                      # Local shadcn-style primitives (Button, Card, Dialog, ...)
├── types/
│   ├── client.ts                # UI-facing types (Client, ClientProject, Invoice, ...)
│   ├── agency-client.ts         # Real Firestore doc shape for `agencyClients`
│   ├── project.ts                # Real Firestore doc shape for `projects`
│   ├── note.ts                   # Real Firestore doc shape for `notes`
│   ├── message.ts                 # Real Firestore doc shape for `messages` + MessageAttachment
│   └── invoice.ts                # Real Firestore doc shape for `invoices`
└── lib/
    ├── get-client-profile.ts    # Real Firestore read (client + projects + invoices + notes + files)
    ├── get-client-basic.ts      # Lightweight client-identity read, used by the chat route
    ├── get-client-files.ts      # Derives "recent files" from message attachments
    ├── firestore-mappers.ts     # Converts raw Firestore docs -> UI types
    ├── derive.ts                 # Shared projectProgress/financials calculations
    ├── derive-activity.ts        # Derives the Activity timeline from projects/invoices/notes
    ├── client-mutations.ts       # updateClient — real Firestore write
    ├── project-mutations.ts      # createProject — real Firestore write
    ├── note-mutations.ts         # createNote — real Firestore write
    ├── invoice-mutations.ts      # createInvoice/sendInvoice/markInvoiceAsPaid — real writes
    ├── invoice-helpers.ts        # Derived "overdue" status, total calculation
    ├── message-mutations.ts      # sendMessage — real Firestore write + Storage upload
    ├── message-listeners.ts      # subscribeToMessages — live onSnapshot listener
    ├── team-directory.ts         # Mock team list (no real members collection yet)
    ├── permissions/
    │   └── client-permissions.ts # Permission stub — hardcoded true/false today
    └── format.ts                  # Currency/date/initials formatting helpers
```

## Data model

Every collection follows the same convention: `agencyId`-scoped,
`Timestamp | null` fields, a lean `Create*Input` for fast creation, and a
richer `Update*Input` where relevant.

| Collection      | Type file            | Notes |
|-----------------|-----------------------|-------|
| `agencyClients` | `types/agency-client.ts` | The client relationship itself. Status is `active \| pending` only — there's no `inactive`/`archived` concept in the real schema. |
| `projects`      | `types/project.ts`    | `progress` is manually set (no tasks system exists to derive it). `assignedTeam` is denormalized (name/avatar snapshot, not just a userId). |
| `invoices`      | `types/invoice.ts`    | Real line-item invoicing — `amount` is always the sum of `lineItems`, never manually entered. Lifecycle is `draft → sent → paid`. |
| `notes`         | `types/note.ts`       | Author is denormalized onto the doc at write time. |
| `messages`      | `types/message.ts`    | Denormalized sender snapshot, same pattern as notes. `attachments` is a plain array on the doc (see "Messaging" below) — no subcollection. |

`types/client.ts` holds the **UI-facing** versions of these (`Client`,
`ClientProject`, `Invoice`, `ClientNote`, `ClientMessage`) — the shape
every component actually renders. `lib/firestore-mappers.ts` is the one
place that converts between the two, so a Firestore doc shape change
only requires updating a mapper function, not every component that
displays it.

## Features

**Header** — avatar, name, company, contact info, status badge, and
actions (Edit Client, Send Message, Create Project, a "more" menu with
Delete). "Send Message" navigates to the `chat` route (see below) rather
than opening a modal. Archive/Deactivate were removed from the menu —
there's no `archived`/`inactive` status in the real schema to back them
(see "Known gaps" below).

**Edit Client** — full dialog covering every editable field
(`name`, `company`, `phone`, `notes`, `address`, `website`, `timezone`,
`industry`, `tags`). Email is shown but disabled — it's tied to account
linking, not editable here. Writes to `agencyClients/{uid}` and updates
the header immediately.

**Create Project** — name, description, priority, due date, and a team
picker (currently backed by a mock team directory). Always creates with
`status: "upcoming"` and `progress: 0`. Updates the Projects tab and KPI
cards immediately.

**Invoices** — real line-item invoicing:
- **Create Invoice**: dynamic line-item rows (description/qty/price),
  total calculated automatically — no manual total entry.
- **Send Invoice**: flips a draft to `sent`, stamps `issuedDate`.
- **Mark as Paid**: flips `sent` to `paid`, stamps `paidDate`.
- **Overdue** is never stored — it's derived (`sent` + due date passed)
  at render time in `lib/invoice-helpers.ts`, so it can't drift out of
  sync with reality.
- Invoice numbers come from an atomic counter
  (`agencies/{agencyId}/counters/invoices`) via a Firestore transaction,
  so two invoices created simultaneously can never collide on a number.
- "View", "Download PDF", and "Export" remain non-functional placeholders
  — those imply a document-generation feature that hasn't been built yet.

**Notes** — add/view internal notes. Author is resolved from the
signed-in user: `uid` from Firebase Auth (needed since that's what
security rules check against), display name from the app's Zustand
`authStore` (`profile.fullName`).

**Messaging** — a full page at `chat/`, not a modal, so a conversation
gets its own URL and isn't clipped to dialog height. `ChatPageClient`
fetches just enough client identity to render a header (via the
lightweight `get-client-basic.ts`, rather than the full profile bundle),
then hands off to `ChatView` for the live thread:
- Real-time via `subscribeToMessages` (`onSnapshot`) — same listener
  approach as before, just page-shaped instead of Dialog-shaped.
- **File attachments**: up to 5 files per message, 25MB each. The
  message doc is created first (empty `attachments` array) so there's a
  stable `messageId` to scope the Storage path under
  (`messages/{agencyId}/{clientId}/{messageId}/{filename}`), then each
  file is uploaded and the doc is patched with the resulting download
  URLs. Images render as inline thumbnails; other files render as a
  name/size chip that opens in a new tab.
- Messages are grouped with date separators ("Today" / "Yesterday" / a
  full date) computed by comparing each message's day to the previous
  one — no extra data needed for this.
- The Firestore subscription (and the client-identity fetch) both wait
  on `onAuthStateChanged` before querying — starting a listener before
  Firebase Auth resolves the signed-in user can get silently rejected by
  security rules, and `onSnapshot` does not auto-retry after an error.

**Overview tab** — client info card, project progress breakdown, recent
activity, and a financial summary — all derived live from the current
`projects`/`invoices`/`notes` state, not a stored snapshot.

**Activity tab** — a merged, time-sorted timeline synthesized from
`projects`, `invoices`, and `notes` (`lib/derive-activity.ts`) — there's
no dedicated `activity` collection, so this reads existing data instead
of requiring new writes scattered across every mutation function. Notes
carry a real author and attribute correctly; projects and invoices don't
currently store who created them, so those entries fall back to a
generic "Agency Team" actor (see "Known gaps").

**Sidebar** — health score, quick contact ("Message" navigates to the
`chat` route the same as the header button), upcoming deadlines (derived
from projects), recent files, account manager, and tags. Recent files
are derived from message attachments (`lib/get-client-files.ts`) — there's
no separate files collection, so this scans the most recent messages for
a client and flattens any attachments into the list, linking straight to
the Storage download URL.

**KPI cards & financials** — recalculated from live data whenever
projects or invoices change (`lib/derive.ts`), not trusted from whatever
the initial fetch returned. Drafts don't count toward "Revenue Generated"
since they haven't actually been billed yet.

## Real vs. mock data

| Piece | Status |
|---|---|
| Client (read/write) | **Real** — `agencyClients` |
| Projects (read/create) | **Real** — `projects` |
| Invoices (read/create/send/pay) | **Real** — `invoices` |
| Notes (read/create) | **Real** — `notes` |
| Messages (read/send, with attachments) | **Real** — `messages` + Firebase Storage |
| Activity | **Real, but derived** — no dedicated collection; synthesized from projects/invoices/notes (`derive-activity.ts`) |
| Files | **Real, but derived** — no dedicated collection; synthesized from message attachments (`get-client-files.ts`) |
| Team directory (project assignment) | **Mock** — no `members`/`agencyMembers` collection yet |
| Permissions | **Mock** — `getClientPagePermissions()` returns hardcoded `true` for everything |

## Architecture notes

**Why the fetch happens client-side, not in `page.tsx`.** A Next.js
Server Component runs on Node.js at request time — it doesn't have
access to the browser's Firebase Auth session. Reading Firestore from
`page.tsx` always looks unauthenticated to security rules, no matter how
permissive those rules are. `ClientProfileClient` (a Client Component)
does the fetch itself in a `useEffect`, where the real signed-in session
exists. `page.tsx` stays a thin shell that just passes `clientUid` down.
The `chat/page.tsx` route follows the exact same shell pattern.

**Why state is lifted into `ClientProfileClient` instead of each
component managing its own.** Creating a project needs to update the KPI
cards *and* the Projects tab simultaneously — two siblings, neither of
which owns the other's data. `ClientProfileClient` holds `client`,
`projects`, `invoices`, and `notes` as state, computes `projectProgress`,
`financials`, and `activity` from them on every change, and passes the
merged result down. Every mutation (edit client, create project, send
invoice, add note) updates this shared state so every consumer reflects
it instantly — no `router.refresh()` round-trip needed for interactions
that originate client-side.

**Why mutation functions take an `author`/data object instead of calling
hooks themselves.** Files like `note-mutations.ts` are plain async
utilities, not React components — they can't call `useAuthstore()` or
any other hook directly (Rules of Hooks). The calling component reads
whatever it needs with hooks and passes the result in as a parameter.

**Why Activity and Files are derived instead of stored.** Both would
otherwise require a new collection plus new writes threaded through
every existing mutation function (`project-mutations.ts`,
`invoice-mutations.ts`, etc.) just to log that something happened.
Deriving them from data that's already being fetched (or, for files,
already sitting on message docs) gets a working tab with zero new writes
and zero new reads beyond one bounded query — at the cost of the actor
attribution gap noted below. If more precise, editorial control over
activity wording/entries becomes necessary later, that's the point to
introduce a real `activity` collection instead.

## Known gaps / open decisions

- **Firestore security rules are wide open** (`allow read, write: if
  request.auth != null` on every document) — intentional for now to avoid
  friction during development, but this must be tightened to scope reads/
  writes by `agencyId` (via the `users/{uid}.agencyId` mapping) before
  this goes anywhere near real users.
- **Archive/Deactivate** have no backing field in `AgencyClientDocument`
  — removed from the UI until there's a real status/flag to represent
  them.
- **`accountManager` and `healthScore`** (shown in the sidebar) have no
  home in Firestore yet — still mock/undefined in practice.
- **Activity attribution on projects/invoices is generic.** Neither
  `ProjectDocument` nor `InvoiceDocument` stores who created them today,
  so those Activity entries fall back to a generic "Agency Team" actor.
  Real attribution would mean adding a `createdBy`/`actorId` field when
  those docs are written.
- **"View", "Download PDF", "Export"** on invoices are inert placeholders.
- **Team assignment** on Create Project pulls from a hardcoded mock list,
  not a real members collection.