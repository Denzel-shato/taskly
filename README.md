
Taskly
Taskly is a client and project management application for agencies. It
provides a shared workspace for managing client relationships, projects,
invoices, notes, and client conversations.

Features
Agency and client accounts with account-specific dashboard
experiences.
Client management with pending and active relationships, contact
details, search, filtering, and sorting.
Project tracking with status, priority, progress, deadlines,
team assignments, and project-level financials.
Invoice management with line items, calculated totals, invoice
numbering, status transitions, and PDF generation.
Client messaging with file attachments and a shared conversation
thread.
Notes for agency-internal information and project-scoped notes
visible to linked clients.
Dashboard summaries for clients, projects, invoices, revenue,
conversations, and recent files.
Calendar views for project deadlines and invoice due dates.
Profile settings for agency branding and client contact
information.
Some areas remain incomplete; see Known
limitations.

Tech stack
Next.js App Router
React and TypeScript
Firebase Authentication
Cloud Firestore
Firebase Storage
Tailwind CSS
shadcn-style UI primitives
Zustand for client-side authentication/profile state
Zod for form validation
Architecture
Taskly uses Firebase directly from the client for authenticated
application data access. The Firebase client is initialized in
app/lib/firebase/client.ts. Dashboard routes are grouped under
app/dashboard/, with page components generally acting as route shells
and client components handling authenticated reads and interactive
state.

Firestore data is stored primarily in top-level collections. Documents
are associated through identifiers such as agencyId, clientId, and
projectId, rather than nested under each agency or client. The invoice
counter is the exception: it is stored at
agencies/{agencyId}/counters/invoices.

Data model
Collection / path Purpose

users/{uid} User profile and account type
(agency or client).

agencyClients/{relationshipId} Agency-client relationship,
including invitation/activation
state and client contact
details.

projects/{projectId} Project status, priority,
progress, deadline,
assigned-team snapshot, and
relationship identifiers.

invoices/{invoiceId} Invoice details, line items,
calculated amount, currency,
dates, and status.

notes/{noteId} Agency notes and project-scoped
notes, with author and
relationship metadata.

messages/{messageId} Messages shared between an
agency and its linked client,
including attachment metadata.

agencies/{agencyId}/counters/invoices Transaction-backed invoice
number counter.

There is no separate clients collection in the current data model.
agencyClients represents the relationship and the agency's client
record; clientUserId is populated when a client claims or activates
the relationship.

Important data conventions
users/{uid}.accountType is set during account creation and is not
intended to change afterward.
A relationship in agencyClients can be pending or active.
Invoice status is stored as draft, sent, or paid. overdue is
derived at render time when a sent invoice is past its due date; it
is not a persisted status.
Invoice totals are calculated from line items.
Messages are immutable after creation. Attachments must be uploaded
before the message document is created, and their metadata is
included in that initial write.
Project progress is manually maintained; it is not calculated from a
task-management system.
Project team assignments currently store display information rather
than references to a complete employee directory.
Security model
Firestore and Storage security rules are maintained separately and must
be deployed through their respective Firebase console rules editors.

Firestore
The Firestore rules use authentication, agency ownership, and linked-client
relationships to control access. They also validate important fields and
restrict selected updates to specific state transitions.

Users: any signed-in user can read user documents. Users can create
only their own profile, and the initial account type is restricted to
agency or client. Updates preserve the UID, account type, email, and
creation timestamp; selected profile fields are type-checked. Profile
deletion is denied.
Agency-client relationships: agency owners can read and manage their
own relationship records. Signed-in clients can read records matching
their linked UID or email. A client can claim an unclaimed relationship
when the authenticated email matches, the email is verified, and the
update follows the permitted activation-field allowlist.
Projects: reads are allowed to the owning agency and the associated
client relationship. Creation validates core fields and initial state.
Updates are agency-only and validate changed fields; deletion is denied.
Invoices: access checks consider the agency, client relationship, and
optional project association. Creation starts invoices in draft state.
Updates are agency-only and constrained to draft editing, sending, or
marking a sent invoice as paid. Deletion is denied.
Notes: creation is agency-only and validates author and content
fields. Notes cannot be updated or deleted. Client access is granted
through the relationship/project checks expressed in the rules.
Messages: the sender must match the authenticated UID, and the sender
type must correspond to agency or linked-client access. Attachment
metadata is validated, with a maximum of five attachments and a
per-attachment size below 25 MiB. Message updates and deletes are denied.
Invoice counter: only the owning agency can read it. Creation starts
the counter at 1001; updates must increment the current value by one.
Default access: collections and paths without a matching allow
rule are denied by default.
Firestore rules are not query filters. Queries must be constrained so the
rules can establish that every possible result is authorized. Access checks
that use get() also depend on the referenced relationship or project
documents and their fields.

Known security limitation: reads on users/{uid} are permitted to any
authenticated user. This can expose profile fields across agencies, so the
profile document's read policy should be reviewed before using Taskly for
tenants that require stronger isolation. The rules validate many fields,
but this summary is not a substitute for testing each access boundary.

Complete Firestore rules
The following is the current Firestore rules source supplied for this
documentation. Keep it synchronized with the rules deployed in Firebase.
The canonical source should ideally also live in the repository as
firestore.rules, with deployment configured through firebase.json.

service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions 

    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(uid) {
      return isSignedIn() && request.auth.uid == uid;
    }

   
    function isAgencyOwner(agencyId) {
      return isSignedIn() && request.auth.uid == agencyId;
    }

    function isLinkedClient(clientId) {
      return isSignedIn() &&
        get(/databases/$(database)/documents/agencyClients/$(clientId)).data.clientUserId == request.auth.uid;
    }

    function agencyOwnsClient(clientId) {
      return isSignedIn() &&
        get(/databases/$(database)/documents/agencyClients/$(clientId)).data.agencyId == request.auth.uid;
    }

    function agencyOwnsProject(projectId) {
      return isSignedIn() &&
        get(/databases/$(database)/documents/projects/$(projectId)).data.agencyId == request.auth.uid;
    }

    function isLinkedClientOfProject(projectId) {
      return isSignedIn() &&
        isLinkedClient(get(/databases/$(database)/documents/projects/$(projectId)).data.clientId);
    }

function isValidAttachment(a) {
  return a.name is string
    && a.url is string
    && a.url.matches('https://firebasestorage[.]googleapis[.]com/.*')
    && a.contentType is string
    && a.sizeBytes is number
    && a.sizeBytes > 0
    && a.sizeBytes < 26214400;
}

function attachmentsValid(attachments) {
  return attachments.size() <= 5 &&
    (attachments.size() < 1 || isValidAttachment(attachments[0])) &&
    (attachments.size() < 2 || isValidAttachment(attachments[1])) &&
    (attachments.size() < 3 || isValidAttachment(attachments[2])) &&
    (attachments.size() < 4 || isValidAttachment(attachments[3])) &&
    (attachments.size() < 5 || isValidAttachment(attachments[4]));
  
}
                           // Actual collections

    match /users/{uid} {
      allow read: if isSignedIn();
      allow create: if isOwner(uid)
  && request.resource.data.uid == request.auth.uid
  && request.resource.data.accountType in ["agency", "client"]
  && request.resource.data.email is string
  && request.resource.data.fullName is string
  && request.resource.data.profileCompleted == false
  && request.resource.data.createdAt is timestamp
  && (
       (request.resource.data.accountType == "agency"
         && request.resource.data.companyName is string
         && request.resource.data.teamSize is string)
       ||
       (request.resource.data.accountType == "client"
         && request.resource.data.companyName == null
         && request.resource.data.teamSize == null)
     );
      allow update: if isOwner(uid)
  && request.resource.data.uid == resource.data.uid
  && request.resource.data.accountType == resource.data.accountType
  && request.resource.data.email == resource.data.email
  && request.resource.data.createdAt == resource.data.createdAt
  && request.resource.data.fullName is string
  && request.resource.data.profileCompleted is bool
  && (!('emailVerified' in request.resource.data.diff(resource.data).affectedKeys()))
  && (!('updatedAt' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.updatedAt is timestamp)
  && (!('address' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.address is string)
  && (!('phone' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.phone is string)
  && (!('website' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.website is string)
  && (!('logoUrl' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.logoUrl is string);
      allow delete: if false;
    }

    match /agencyClients/{clientId} {
      allow read: if isAgencyOwner(resource.data.agencyId) ||
        (isSignedIn() && resource.data.clientUserId == request.auth.uid) ||
        (isSignedIn() && resource.data.clientEmail == request.auth.token.email);

      allow create: if isAgencyOwner(request.resource.data.agencyId)
  && request.resource.data.clientName is string
  && request.resource.data.clientEmail is string
  && request.resource.data.company is string
  && request.resource.data.phone is string
  && request.resource.data.notes is string
  && request.resource.data.revenue is number
  && request.resource.data.activeProjects is number
  && request.resource.data.status in ["pending", "active"]
  && request.resource.data.createdAt is timestamp
  && request.resource.data.updatedAt is timestamp
  && (request.resource.data.clientUserId == null || request.resource.data.clientUserId is string)
  && (request.resource.data.activatedAt == null || request.resource.data.activatedAt is timestamp)
  && (!('address' in request.resource.data) || request.resource.data.address is string);

     allow update: if
    (isAgencyOwner(resource.data.agencyId) &&
      request.resource.data.agencyId == resource.data.agencyId &&
      request.resource.data.clientName is string &&
      request.resource.data.company is string &&
      request.resource.data.phone is string &&
      request.resource.data.notes is string &&
      request.resource.data.address is string &&
      request.resource.data.website is string &&
      request.resource.data.timezone is string &&
      request.resource.data.industry is string &&
      request.resource.data.tags is list &&
      request.resource.data.updatedAt is timestamp) ||

    (isSignedIn() &&
      request.auth.token.email == resource.data.clientEmail &&
      request.auth.token.email_verified == true &&
      resource.data.clientUserId == null &&
      request.resource.data.clientUserId == request.auth.uid &&
      request.resource.data.status == "active" &&
      request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(["clientUserId", "status", "activatedAt", "updatedAt"]));
      allow delete: if isAgencyOwner(resource.data.agencyId);
    }

    match /projects/{projectId} {
      allow read: if isAgencyOwner(resource.data.agencyId) ||
        agencyOwnsClient(resource.data.clientId) ||
        isLinkedClient(resource.data.clientId);
      allow create: if isAgencyOwner(request.resource.data.agencyId)
  && agencyOwnsClient(request.resource.data.clientId)
  && request.resource.data.name is string
  && request.resource.data.description is string
  && request.resource.data.status == "upcoming"
  && request.resource.data.priority in ["low", "medium", "high", "urgent"]
  && request.resource.data.progress == 0
  && request.resource.data.assignedTeam is list
  && request.resource.data.archived == false
  && (request.resource.data.dueDate == null || request.resource.data.dueDate is timestamp)
  && request.resource.data.createdAt is timestamp
  && request.resource.data.updatedAt is timestamp
  && request.resource.data.completedAt == null;


  
      allow update: if isAgencyOwner(resource.data.agencyId)
  && request.resource.data.agencyId == resource.data.agencyId
  && request.resource.data.clientId == resource.data.clientId
  && request.resource.data.updatedAt is timestamp
  && (!('name' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.name is string)
  && (!('description' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.description is string)
  && (!('status' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.status in ["upcoming", "in_progress", "completed", "cancelled", "archived"])
  && (!('priority' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.priority in ["low", "medium", "high", "urgent"])
  && (!('progress' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.progress is number)
  && (!('dueDate' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.dueDate == null || request.resource.data.dueDate is timestamp)
  && (!('assignedTeam' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.assignedTeam is list)
  && (!('archived' in request.resource.data.diff(resource.data).affectedKeys()) || request.resource.data.archived is bool)
  && (!('completedAt' in request.resource.data.diff(resource.data).affectedKeys()) || (resource.data.completedAt == null && request.resource.data.completedAt is timestamp));
    allow delete: if false;
    
    }


    match /invoices/{invoiceId} {
      allow read: if isAgencyOwner(resource.data.agencyId) ||
        agencyOwnsClient(resource.data.clientId) ||
        (resource.data.projectId != null && agencyOwnsProject(resource.data.projectId)) ||
        isLinkedClient(resource.data.clientId) ||
        (resource.data.projectId != null && isLinkedClientOfProject(resource.data.projectId));
     allow create: if isAgencyOwner(request.resource.data.agencyId)
  && agencyOwnsClient(request.resource.data.clientId)
  && (request.resource.data.projectId == null || agencyOwnsProject(request.resource.data.projectId))
  && request.resource.data.number is string
  && request.resource.data.lineItems is list
  && request.resource.data.amount is number
  && request.resource.data.currency is string
  && request.resource.data.status == "draft"
  && request.resource.data.notes is string
  && request.resource.data.issuedDate == null
  && request.resource.data.dueDate is timestamp
  && request.resource.data.paidDate == null
  && request.resource.data.createdAt is timestamp
  && request.resource.data.updatedAt is timestamp;


     allow update: if isAgencyOwner(resource.data.agencyId)
  && request.resource.data.agencyId == resource.data.agencyId
  && request.resource.data.clientId == resource.data.clientId
  && request.resource.data.projectId == resource.data.projectId
  && request.resource.data.number == resource.data.number
  && request.resource.data.updatedAt is timestamp
  && (
    // Branch A: edit a draft (updateDraftInvoice)
    (resource.data.status == "draft"
      && request.resource.data.status == "draft"
      && request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(["lineItems", "amount", "dueDate", "notes", "updatedAt"])
      && request.resource.data.lineItems is list
      && request.resource.data.amount is number
      && request.resource.data.dueDate is timestamp
      && request.resource.data.notes is string)
    ||
    // Branch B: send (sendInvoice)
    (resource.data.status == "draft"
      && request.resource.data.status == "sent"
      && request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(["status", "issuedDate", "updatedAt"])
      && request.resource.data.issuedDate is timestamp)
    ||
    // Branch C: mark paid (markInvoiceAsPaid)
    (resource.data.status == "sent"
      && request.resource.data.status == "paid"
      && request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(["status", "paidDate", "updatedAt"])
      && request.resource.data.paidDate is timestamp)
  );
    allow delete : if false ;
    }

    match /notes/{noteId} {
      allow read: if isAgencyOwner(resource.data.agencyId) ||
        agencyOwnsClient(resource.data.clientId) ||
        (resource.data.projectId != null && agencyOwnsProject(resource.data.projectId)) ||
        (resource.data.projectId != null && isLinkedClientOfProject(resource.data.projectId));
      allow create: if isAgencyOwner(request.resource.data.agencyId)
  && agencyOwnsClient(request.resource.data.clientId)
  && (request.resource.data.projectId == null || agencyOwnsProject(request.resource.data.projectId))
  && request.resource.data.authorId == request.auth.uid
  && request.resource.data.authorName is string
  && (request.resource.data.authorAvatarUrl == null || request.resource.data.authorAvatarUrl is string)
  && request.resource.data.content is string
  && request.resource.data.attachmentCount == 0
  && request.resource.data.createdAt is timestamp
  && (!('updatedAt' in request.resource.data) || request.resource.data.updatedAt is timestamp);
      allow update: if false;
      allow delete : if false;
    }

    match /messages/{messageId} {
      allow read: if isAgencyOwner(resource.data.agencyId) ||
        agencyOwnsClient(resource.data.clientId) ||
        isLinkedClient(resource.data.clientId);

      allow create: if request.resource.data.senderId == request.auth.uid
  && (
    (isAgencyOwner(request.resource.data.agencyId)
      && agencyOwnsClient(request.resource.data.clientId)
      && request.resource.data.senderType == "agency")
    ||
    (isLinkedClient(request.resource.data.clientId)
      && get(/databases/$(database)/documents/agencyClients/$(request.resource.data.clientId)).data.agencyId == request.resource.data.agencyId
      && request.resource.data.senderType == "client")
  )
  && request.resource.data.senderName is string
  && (request.resource.data.senderAvatarUrl == null || request.resource.data.senderAvatarUrl is string)
  && request.resource.data.content is string
  && request.resource.data.attachments is list
  && attachmentsValid(request.resource.data.attachments)
  && request.resource.data.createdAt is timestamp;
      allow update, delete: if false;
    }

   
match /agencies/{agencyId}/counters/{counterId} {
  allow read: if isAgencyOwner(agencyId);

  allow create: if isAgencyOwner(agencyId)
    && request.resource.data.keys().hasOnly(["current"])
    && request.resource.data.current is number
    && request.resource.data.current == 1001;

  allow update: if isAgencyOwner(agencyId)
    && request.resource.data.keys().hasOnly(["current"])
    && request.resource.data.current is number
    && request.resource.data.current == resource.data.current + 1;
}

  }
}
Firebase Storage
The current rules define two upload locations:

messages/{agencyId}/{clientId}/{messageId}/{fileName} for message
attachments, including invoice PDFs delivered through chat.
users/{agencyId}/logo/{fileName} for agency logos.
Writes are restricted to the relevant agency or linked client, according
to the path. Other paths are denied by default and need explicit rules
before they can be used. Read access to the listed paths is available to
signed-in users; download URLs should be treated as shareable access
links.

Project structure
The following trees document the main dashboard routes and the
responsibilities of their files. Comments describe the intended
responsibilities reflected in the current project documentation; verify
them against the source when making structural changes.

Dashboard overview
app/dashboard/
├── calendar/
│   ├── page.tsx
│   └── components/
│       ├── CalendarClient.tsx
│       └── CalendarGrid.tsx
├── clients/
│   ├── page.tsx
│   ├── ClientStats.tsx
│   ├── ClientSearch.tsx
│   ├── ClientTable.tsx
│   ├── ClientStatusBadge.tsx
│   ├── AddClientModal.tsx
│   ├── EmptyClientsState.tsx
│   ├── ToastStake.tsx
│   ├── hooks/
│   │   └── useToast.ts
│   ├── lib/
│   │   ├── clients.ts
│   │   └── clientFormSchema.ts
│   ├── types/
│   │   └── client.ts
│   └── services/
│       └── agencyClients.ts
├── clients/[clientsUid]/
│   ├── page.tsx
│   ├── chat/
│   │   ├── page.tsx
│   │   ├── ChatPageClient.tsx
│   │   └── ChatView.tsx
│   ├── components/
│   │   ├── ClientProfileClient.tsx
│   │   ├── ClientHeader.tsx
│   │   ├── ClientSummaryCards.tsx
│   │   ├── ClientProfileTabs.tsx
│   │   ├── ClientOverview.tsx
│   │   ├── ClientProjectsTable.tsx
│   │   ├── ClientInvoicesTable.tsx
│   │   ├── ClientActivityTab.tsx
│   │   ├── ClientActivityTimelineList.tsx
│   │   ├── ClientNotes.tsx
│   │   ├── ClientSidebar.tsx
│   │   ├── ClientProfileSkeleton.tsx
│   │   ├── EditClientDialog.tsx
│   │   ├── CreateProjectDialog.tsx
│   │   ├── CreateInvoiceDialog.tsx
│   │   ├── EmptyState.tsx
│   │   └── ui/
│   ├── types/
│   │   ├── client.ts
│   │   ├── agency-client.ts
│   │   ├── agency.ts
│   │   ├── project.ts
│   │   ├── note.ts
│   │   ├── message.ts
│   │   └── invoice.ts
│   └── lib/
│       ├── get-client-profile.ts
│       ├── get-client-basic.ts
│       ├── get-client-files.ts
│       ├── get-agency-branding.ts
│       ├── get-lifetime-revenue.ts
│       ├── firestore-mappers.ts
│       ├── derive.ts
│       ├── derive-activity.ts
│       ├── client-mutations.ts
│       ├── agency-mutations.ts
│       ├── project-mutations.ts
│       ├── note-mutations.ts
│       ├── invoice-mutations.ts
│       ├── invoice-helpers.ts
│       ├── message-mutations.ts
│       ├── message-listeners.ts
│       ├── invoice-pdf.ts
│       ├── team-directory.ts
│       ├── permissions/
│       │   └── client-permissions.ts
│       └── format.ts
├── invoices/[invoicesUid]/
│   └── lib/
│       └── send-invoice-via-chat.ts
├── messages/
│   └── lib/
│       └── get-conversations-list.ts
├── projects/
│   ├── page.tsx
│   ├── components/
│   │   ├── ProjectsListClient.tsx
│   │   ├── ProjectsSummaryCards.tsx
│   │   └── ProjectsTable.tsx
│   └── lib/
│       └── get-projects-list.ts
├── projects/[projectsUid]/
│   ├── components/
│   │   ├── ProjectDetailClient.tsx
│   │   ├── ProjectHeader.tsx
│   │   ├── ProjectStatusCard.tsx
│   │   ├── ProjectTeamCard.tsx
│   │   ├── ProjectCommentsCard.tsx
│   │   └── ProjectFinancialsCard.tsx
│   └── lib/
│       ├── get-agency-project-profile.ts
│       ├── add-project-comment.ts
│       └── update-project-team.ts
├── settings/
│   ├── page.tsx
│   └── components/
│       └── SettingsClient.tsx
└── lib/
    ├── get-dashboard-overview.ts
    ├── get-client-dashboard-overview.ts
    ├── dashboard-adapters.ts
    ├── get-recent-agency-files.ts
    └── get-calendar-events.ts
Shared application code:

app/lib/
├── firebase/
│   └── client.ts
└── store/
    └── authStore.ts
Clients list: app/dashboard/clients/
File Responsibility

page.tsx Main Clients page; coordinates data
and layout.

ClientStats.tsx Displays total, active, pending,
and revenue statistics.

ClientSearch.tsx Search input, status filter, and
sort controls.

ClientTable.tsx Desktop table and mobile card
layout.

ClientStatusBadge.tsx Active/pending status indicator.

AddClientModal.tsx Form for creating an agency-client
relationship.

EmptyClientsState.tsx Empty state when no clients are
available.

ToastStake.tsx Toast notification stack.

hooks/useToast.ts Toast state management.

lib/clientFormSchema.ts Zod schema and types for the Add
Client form.

services/agencyClients.ts Firestore operations for
agency-client relationships.

lib/clients.ts is a legacy, unused module containing the previous
standalone-client Firestore calls. types/client.ts is a UI-facing
legacy type that is still used for display. The active Firestore
relationship operations are centralized in services/agencyClients.ts:
createAgencyClientRelationship, activatePendingRelationships,
subscribeToAgencyClients, getAgencyClients, updateAgencyClient,
and deleteAgencyClient.

When a relationship is created, createAgencyClientRelationship checks
for an existing user with the supplied email and selects the initial
active or pending status. activatePendingRelationships runs on
authentication-state changes and batch-activates pending relationships
matching the signed-in user's email. Activation errors are logged rather
than propagated to the authentication flow.

Required Firestore composite index: agencyClients with
clientEmail ascending and status ascending, used by the
pending-activation query.

Client profile: app/dashboard/clients/[clientsUid]/
File or directory Responsibility

page.tsx Thin route shell that passes the
client UID to the client-side
profile.

chat/page.tsx Chat route shell.

chat/ChatPageClient.tsx Loads client identity and renders
the chat header and view.

chat/ChatView.tsx Message list, composer, and file
attachments.

components/ClientProfileClient.tsx Owns profile page state and
client-side data fetching.

components/ClientHeader.tsx Avatar, contact information,
status, and actions.

components/ClientSummaryCards.tsx Client profile KPI cards.

components/ClientProfileTabs.tsx Profile tab navigation.

components/ClientOverview.tsx Overview tab content.

components/ClientProjectsTable.tsx Client projects table.

components/ClientInvoicesTable.tsx Client invoices table.

components/ClientActivityTab.tsx Activity tab shell.

components/ClientActivityTimelineList.tsx Shared activity timeline, also used
by the Overview tab.

components/ClientNotes.tsx Add and view notes.

components/ClientSidebar.tsx Health score, contact shortcut,
deadlines, and recent files.

components/ClientProfileSkeleton.tsx Loading skeleton matching the
profile layout.

components/EditClientDialog.tsx Client editing dialog.

components/CreateProjectDialog.tsx Project creation dialog.

components/CreateInvoiceDialog.tsx Invoice creation dialog.

components/EmptyState.tsx Shared empty-state component.

components/ui/ Local shadcn-style UI primitives.

types/client.ts UI-facing client, project, invoice,
note, and message types.

types/agency-client.ts Firestore shape for agencyClients
documents.

types/agency.ts Agency document and branding types.

types/project.ts Project document type.

types/note.ts Note document type.

types/message.ts Message document and attachment
types.

types/invoice.ts Invoice document type.

lib/get-client-profile.ts Reads client details, projects,
invoices, notes, and files.

lib/get-client-basic.ts Lightweight client identity read
used by the chat route.

lib/get-client-files.ts Derives recent files from message
attachments.

lib/get-agency-branding.ts Reads agency name, logo, and
contact details.

lib/get-lifetime-revenue.ts Calculates lifetime and
previous-year revenue from paid
invoices.

lib/firestore-mappers.ts Maps Firestore documents to UI
types.

lib/derive.ts Project progress and financial
calculations.

lib/derive-activity.ts Derives the activity timeline from
projects, invoices, and notes.

lib/client-mutations.ts Client record updates.

lib/agency-mutations.ts Updates agency/client profile
fields and handles logo/avatar
uploads.

lib/project-mutations.ts Project creation and related
mutations.

lib/note-mutations.ts Note creation.

lib/invoice-mutations.ts Invoice creation, sending, payment
marking, and draft updates.

lib/invoice-helpers.ts Invoice display status and total
calculations.

lib/message-mutations.ts Creates messages after attachment
uploads have completed.

lib/message-listeners.ts Real-time message subscription.

lib/invoice-pdf.ts Generates invoice PDF files.

lib/team-directory.ts Placeholder team-directory
implementation; no real member
collection yet.

lib/permissions/client-permissions.ts Placeholder permission helpers with
hardcoded results.

lib/format.ts Currency, date, and initials
formatting.

The route shells remain thin because Firestore reads require the
browser's authenticated Firebase session. Profile data fetching and the
message listener should wait until the authentication state has resolved
and the signed-in user's UID is available.

Other dashboard areas
app/dashboard/calendar/: calendar page and components.
CalendarClient.tsx owns month navigation and event loading;
CalendarGrid.tsx renders the month grid and event chips.
app/dashboard/projects/: agency-wide project list, summary cards,
filters, sorting, and project-list data access.
app/dashboard/projects/[projectsUid]/: project detail UI, project
data access, comments, team assignment, and project financials.
app/dashboard/invoices/[invoicesUid]/lib/send-invoice-via-chat.ts:
coordinates agency branding lookup, invoice PDF generation, message
creation, and the invoice status transition from draft to sent.
app/dashboard/settings/: shared settings page for agency branding
and client profile details.
app/dashboard/lib/: dashboard overview data, adapters, recent
agency files, and calendar event retrieval.
app/dashboard/messages/lib/get-conversations-list.ts: agency-side
conversation list data access.
Key implementation details
Authentication and dashboard routes
app/dashboard/layout.tsx waits for Firebase Authentication's initial
state check before deciding whether to render dashboard content.
Signed-out visitors are redirected to /login; a loading state is shown
while authentication is unresolved.

Client-side data listeners and profile fetches should wait until the
authenticated user's profile/UID is available. Starting Firestore
requests before the auth state resolves can result in permission errors,
and a failed onSnapshot listener does not automatically recover from
every initial error.

Client relationship activation
When an agency creates a relationship, the app checks whether a user
with the supplied email already exists and chooses the appropriate
relationship status. Pending relationships can be activated when the
matching client signs in. The activation update is restricted by
Firestore rules to the relationship's activation fields.

Invoice numbering and delivery
Invoice numbers use a Firestore transaction-backed counter to avoid
collisions between concurrent invoice creations. The send-via-chat flow
fetches agency branding, generates an invoice PDF, posts the PDF as a
message attachment, and then transitions the invoice from draft to
sent.

Dashboard data
Dashboard summaries are derived from shared collection reads rather than
issuing separate reads for every statistic. Historical client counts and
revenue are reconstructed from creation/payment dates. Some project and
invoice trend charts use proxy metrics because status history is not
stored.

Local development
Install a supported Node.js version and npm.

Clone the repository and install dependencies:

git clone https://github.com/Denzel-shato/taskly.git
cd taskly
npm install
Configure the Firebase project and any required client configuration
using the settings referenced by app/lib/firebase/client.ts.

Start the Next.js development server:

npm run dev
The available npm scripts are defined in package.json. Firebase
Authentication, Firestore, and Storage must be configured for the
application's connected features to work. Deploy the Firestore and
Storage rules separately when updating access controls.

Known limitations
User documents are readable by any authenticated user; stronger
tenant isolation may be needed for production use across unrelated
agencies.
The team directory is not implemented. Project team assignment
currently relies on manual entry.
Client sidebar fields such as account manager and health score are
not backed by a complete persisted model.
The address collected in the Add Client form is not currently
persisted through the agency-client relationship flow.
Project and invoice activity attribution may fall back to a generic
agency-team label because creator IDs are not stored on those
records.
Invoice actions such as standalone viewing, PDF download, and export
are incomplete outside the send-via-chat flow.
Search-index and calendar-event reads have previously encountered
Firestore permission errors and should be verified against the
deployed rules.
Storage rules currently cover message attachments and agency logos
only. Additional upload locations require explicit rules.
The permissions helper and team directory include placeholder/mock
behavior.
Project progress is manually entered; there is no task system from
which to calculate it.
Some dashboard trend values are approximations because the
application does not retain full status-change history.
