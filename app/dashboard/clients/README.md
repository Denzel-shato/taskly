# Clients Feature

This folder implements the **Clients** page of the agency dashboard — the screen where an
agency views, searches, and adds the people/companies they work with.

As of this version, clients are no longer standalone documents. They are modeled as
**agency-client relationships**, which lets a client "link up" to their own account
automatically once they sign up, without the agency having to do anything extra.

---

## Folder structure

```
app/
├── dashboard/
│   └── clients/
│       ├── page.tsx                # Main Clients page (data + layout orchestration)
│       ├── ClientStats.tsx         # Stat cards: total / active / pending / revenue
│       ├── ClientSearch.tsx        # Search input + status filter + sort dropdown
│       ├── ClientTable.tsx         # Desktop table + mobile card list
│       ├── ClientStatusBadge.tsx   # "Active" / "Pending" pill
│       ├── AddClientModal.tsx      # Form modal for adding a new client
│       ├── EmptyClientsState.tsx   # Empty state shown when there are zero clients
│       ├── ToastStake.tsx          # Toast notification stack
│       ├── hooks/
│       │   └── useToast.ts         # Toast state management hook
│       ├── lib/
│       │   ├── clients.ts          # (legacy, unused) old standalone-client Firestore calls
│       │   └── clientFormSchema.ts # Zod schema + types for the Add Client form
│       └── types/
│           └── client.ts           # UI-facing `Client` type (legacy, still used for display)
│        └── services/
        └── agencyClients.ts         # All Firestore logic for agency-client relationships 
└── lib/
    ├── firebase/
    │   └── client.ts                # Firebase app/auth/db initialization
    ├── store/
    │   └── authStore.ts             # Zustand store holding the signed-in agency's profile
    ├── types/
    │   └── agencyClient.ts          # Firestore-facing types for the agencyClients collection
    ├── utils/
    │   └── clientFormatters.ts      # Shared display helpers (initials, date formatting)
    

The page itself (`page.tsx`) and its UI components (`ClientStats`, `ClientTable`, etc.) stay
**purely presentational** — none of them talk to Firestore directly. All data access goes
through `app/lib/services/agencyClients.ts`.

---

## The core idea: relationships, not clients

Previously, adding a client created a document that only the agency could see or use —
if that person later signed up for their own account, there was no automatic way to connect
the two.

Now, adding a client creates a row in a shared `agencyClients` collection that represents
**the relationship between one agency and one client**, and that relationship can be in one
of two states:

| Status    | Meaning                                                                 |
|-----------|--------------------------------------------------------------------------|
| `active`  | The client already has (or now has) a real account, and is linked to it. |
| `pending` | No account exists yet for that email. The relationship is "waiting."     |

```
agencyClients/{relationshipId}
├── agencyId       → uid of the agency that owns this relationship
├── clientUserId   → uid of the client's account, or null if pending
├── clientEmail    → email entered when the client was added
├── clientName
├── company
├── phone
├── notes
├── status         → "active" | "pending"
├── createdAt
├── updatedAt
└── activatedAt    → set only when the relationship becomes active
```

### Why this shape?

- **One collection, queried two ways.** The agency reads `where agencyId == me` to see their
  client list. The auto-activation logic reads `where clientEmail == my email` to find
  relationships waiting on their account. Same documents, two access patterns, no duplication.
- **`clientUserId` starts as `null` on purpose.** It's the signal that a relationship hasn't
  been claimed by a real account yet. Once it's set, that relationship is permanently linked.
- **`activatedAt` is separate from `createdAt`/`updatedAt`.** It answers "when did this person
  actually join," which `createdAt` (when the *agency* added them) can't tell you.

---

## How creating a client works (`createAgencyClientRelationship`)

```
Agency submits Add Client form
        │
        ▼
Look up "users" collection by email
        │
   ┌────┴─────┐
   │          │
Found       Not found
   │          │
   ▼          ▼
status:     status:
"active"    "pending"
clientUserId    clientUserId
= their uid     = null
activatedAt =   activatedAt =
now             null
```

This lookup-and-branch happens **once, synchronously, at creation time** — it's the simplest
version of "is this person already a user?" When the account doesn't exist yet, the
relationship is left pending, and something else has to notice later when it's created.
That's the auto-activation step below.

---

## How auto-activation works (`activatePendingRelationships`)

This is the piece that makes the flow feel automatic instead of manual.

**When it runs:** every time Firebase reports an authenticated user — login, signup, or just
a page load with an existing session (`onAuthStateChanged`).

**What it does:**

```
User becomes authenticated (uid + email)
        │
        ▼
Find all agencyClients where
  clientEmail == user.email AND status == "pending"
        │
        ▼
For each match, update:
  clientUserId = user.uid
  status       = "active"
  activatedAt  = now
  updatedAt    = now
```

### Why a batch write?

A client could have been added by more than one agency before signing up. A single Firestore
`writeBatch` activates every pending relationship for that email in one atomic operation,
rather than looping with individual `updateDoc` calls.

### Why swallow errors here instead of throwing?

This runs silently in the background on every auth state change. If it fails (e.g. a missing
Firestore index, a transient network error), that should never block someone from logging in.
The error is logged to the console instead of thrown.

### Why is it a standalone, reusable function?

It's called from one place today (the dashboard layout's `onAuthStateChanged` listener), but
it's written to accept just `{ uid, email }` — not a Firebase `User` object, not any page-specific
state — so it can be called from a dedicated login page, a signup page, or a server-side
callback later without changes.

---

## Reading clients: one-time vs. real-time

The service exposes both:

- **`subscribeToAgencyClients(agencyId, onChange, onError)`** — an `onSnapshot` listener.
  This is what the Clients page actually uses, so the list updates live (e.g. a pending
  client flips to "Active" the moment they sign up, with no refresh needed).
- **`getAgencyClients(agencyId)`** — a one-time `getDocs` fetch. Not used by the page today,
  but kept available for anywhere a live subscription isn't appropriate (e.g. a server action,
  a one-off export, a background job).

Both share the same query-building and document-mapping logic internally, so there's one
source of truth for "how a relationship becomes a `Client` the UI can render."

### Why sort client-side instead of `orderBy("createdAt")`?

A Firestore query with `where("agencyId", "==", ...)` **and** `orderBy("createdAt")` needs a
composite index. Since agency client lists are expected to stay small, sorting the already-fetched
results in JavaScript avoids that extra index for this one query.

---

## Why the UI components never changed

`ClientTable`, `ClientStats`, `ClientStatusBadge`, and `AddClientModal` all consume a `Client`
object shaped like this (defined in `types/client.ts`):

```ts
interface Client {
  id: string;
  name: string;
  initials: string;
  company: string;
  email: string;
  phone: string;
  status: "active" | "pending" | "inactive";
  activeProjects: number;
  revenue: number;
  lastContact: string;
  joinedDate: string;
}
```

Rather than teaching those components a new shape, `agencyClients.ts` **maps** each Firestore
`AgencyClientDocument` into this same `Client` shape before handing it to the page. Fields the
new model doesn't track yet (`activeProjects`, `revenue`) are filled in as `0` — safe defaults
that keep the stat cards and table rendering exactly as before, with nothing to redesign.

---

## Extending this later

The service layer already has the seams for planned features:

- **Invitation emails** — hook in right after `createAgencyClientRelationship` returns, when
  `status` came back `"pending"`.
- **Editing a client** — `updateAgencyClient(relationshipId, updates)` already exists; wire it
  to an Edit modal.
- **Deleting a client** — `deleteAgencyClient(relationshipId)` already exists; wire it to the
  "Delete" option already present in `ClientTable`'s row menu.
- **Search / filter / pagination** — currently done client-side in `page.tsx` over the full
  subscribed list. If client lists grow large, this is the place to move filtering into the
  Firestore query itself (e.g. `where("status", "==", ...)`) and add pagination via
  `startAfter`/`limit`.

---

## Known gaps / things to double check

- **Firestore composite index required:** `activatePendingRelationships` filters on
  `clientEmail` and `status` together. Firestore will need a composite index on
  `agencyClients (clientEmail Asc, status Asc)` — create it via the console link Firestore
  provides on first run, or manually beforehand.
- **Security rules aren't included here.** At minimum, rules should ensure an agency can only
  read/write relationships where `agencyId == request.auth.uid`, and that `status`/`clientUserId`
  can't be forged by an arbitrary client-side write.
- **The old `clients` collection and `lib/clients.ts` are no longer used** by this page but
  haven't been deleted, in case anything else in the app still depends on them.
- **The `address` field** collected in the Add Client form isn't part of the `agencyClients`
  schema and currently isn't saved anywhere.