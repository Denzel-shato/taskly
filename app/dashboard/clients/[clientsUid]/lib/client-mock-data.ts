// lib/mock/client-mock-data.ts
//
// Temporary mock data source for the client profile page. Replace the body
// of `getClientProfile` with a Firestore call later — the return shape
// (ClientProfileData) is already what the page/components expect, so no
// component changes should be needed.

import type {
  Client,
  ClientActivity,
  ClientFile,
  ClientNote,
  ClientProfileData,
  ClientProject,
  FinancialSummary,
  Invoice,
  ProjectProgressSummary,
} from "../types/client";

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

const mockClient: Client = {
  uid: "client_001",
  name: "Amara Okafor",
  company: "Northwind Studio",
  email: "amara@northwindstudio.com",
  phone: "+1 (415) 555-0132",
  status: "active",
  address: "455 Market St, San Francisco, CA",
  website: "northwindstudio.com",
  timezone: "America/Los_Angeles",
  industry: "Creative Agency",
  notes: "Prefers async updates. Monthly check-in call on the first Monday.",
  tags: ["Retainer", "Priority", "West Coast"],
  accountManager: { uid: "user_09", name: "Jordan Lee" },
  healthScore: 82,
  createdAt: daysAgo(412),
  lastActiveAt: daysAgo(1),
};

const mockProjects: ClientProject[] = [
  {
    uid: "proj_001",
    clientUid: "client_001",
    name: "Brand Refresh 2026",
    status: "in_progress",
    priority: "high",
    progress: 64,
    dueDate: daysFromNow(18),
    assignedTeam: [
      { uid: "u1", name: "Priya Sharma" },
      { uid: "u2", name: "Tom Reyes" },
    ],
    createdAt: daysAgo(60),
  },
  {
    uid: "proj_002",
    clientUid: "client_001",
    name: "Q3 Marketing Site",
    status: "completed",
    priority: "medium",
    progress: 100,
    dueDate: daysAgo(10),
    assignedTeam: [{ uid: "u3", name: "Sam Patel" }],
    createdAt: daysAgo(120),
  },
  {
    uid: "proj_003",
    clientUid: "client_001",
    name: "Internal Dashboard Audit",
    status: "upcoming",
    priority: "low",
    progress: 0,
    dueDate: daysFromNow(45),
    assignedTeam: [{ uid: "u1", name: "Priya Sharma" }],
    createdAt: daysAgo(5),
  },
  {
    uid: "proj_004",
    clientUid: "client_001",
    name: "Legacy Migration",
    status: "cancelled",
    priority: "medium",
    progress: 20,
    dueDate: daysAgo(30),
    assignedTeam: [{ uid: "u2", name: "Tom Reyes" }],
    createdAt: daysAgo(200),
  },
];

const mockInvoices: Invoice[] = [
  {
    uid: "inv_001",
    clientUid: "client_001",
    number: "INV-1042",
    lineItems: [
      {
        uid: "li_001",
        description: "Brand strategy workshop",
        quantity: 1,
        unitPrice: 3200,
      },
      {
        uid: "li_002",
        description: "Logo design — 3 concepts",
        quantity: 1,
        unitPrice: 5000,
      },
    ],
    amount: 8200,
    currency: "USD",
    status: "paid",
    issuedDate: daysAgo(40),
    dueDate: daysAgo(26),
    paidDate: daysAgo(28),
  },
  {
    uid: "inv_002",
    clientUid: "client_001",
    number: "INV-1058",
    lineItems: [
      {
        uid: "li_003",
        description: "Homepage redesign — March",
        quantity: 1,
        unitPrice: 5400,
      },
    ],
    amount: 5400,
    currency: "USD",
    status: "sent",
    issuedDate: daysAgo(12),
    dueDate: daysFromNow(3),
  },
  {
    uid: "inv_003",
    clientUid: "client_001",
    number: "INV-1049",
    lineItems: [
      {
        uid: "li_004",
        description: "Monthly retainer — February",
        quantity: 1,
        unitPrice: 3100,
      },
    ],
    amount: 3100,
    currency: "USD",
    status: "sent", // dueDate is in the past -> table will display this as "Overdue" automatically
    issuedDate: daysAgo(35),
    dueDate: daysAgo(5),
  },
  {
    uid: "inv_004",
    clientUid: "client_001",
    number: "INV-1063",
    lineItems: [
      {
        uid: "li_005",
        description: "Design hours",
        quantity: 20,
        unitPrice: 150,
      },
      {
        uid: "li_006",
        description: "Hosting — annual",
        quantity: 1,
        unitPrice: 3000,
      },
    ],
    amount: 6000,
    currency: "USD",
    status: "draft",
    dueDate: daysFromNow(30),
  },
];
 

const mockActivity: ClientActivity[] = [
  {
    uid: "act_001",
    clientUid: "client_001",
    type: "payment_received",
    actor: { uid: "u9", name: "Jordan Lee" },
    description: "Payment received for INV-1042",
    createdAt: daysAgo(1),
  },
  {
    uid: "act_002",
    clientUid: "client_001",
    type: "task_completed",
    actor: { uid: "u1", name: "Priya Sharma" },
    description: 'Completed "Homepage hero exploration"',
    createdAt: daysAgo(2),
  },
  {
    uid: "act_003",
    clientUid: "client_001",
    type: "comment_added",
    actor: { uid: "u3", name: "Sam Patel" },
    description: "Left a comment on Q3 Marketing Site",
    createdAt: daysAgo(4),
  },
  {
    uid: "act_004",
    clientUid: "client_001",
    type: "invoice_created",
    actor: { uid: "u9", name: "Jordan Lee" },
    description: "Created INV-1063",
    createdAt: daysAgo(1),
  },
  {
    uid: "act_005",
    clientUid: "client_001",
    type: "project_created",
    actor: { uid: "u9", name: "Jordan Lee" },
    description: 'Created "Internal Dashboard Audit"',
    createdAt: daysAgo(5),
  },
];

const mockNotes: ClientNote[] = [
  {
    uid: "note_001",
    clientUid: "client_001",
    author: { uid: "u9", name: "Jordan Lee" },
    content:
      "Amara mentioned they're exploring a rebrand for their sub-label in Q4. Worth proposing a discovery workshop next quarter.",
    attachmentCount: 0,
    createdAt: daysAgo(6),
  },
  {
    uid: "note_002",
    clientUid: "client_001",
    author: { uid: "u1", name: "Priya Sharma" },
    content: "Shared updated brand guidelines PDF ahead of Monday's call.",
    attachmentCount: 1,
    createdAt: daysAgo(14),
  },
];

const mockFiles: ClientFile[] = [
  {
    uid: "file_001",
    clientUid: "client_001",
    name: "Brand-Guidelines-v3.pdf",
    url: "#",
    sizeBytes: 2_400_000,
    uploadedAt: daysAgo(14),
  },
  {
    uid: "file_002",
    clientUid: "client_001",
    name: "Kickoff-Notes.docx",
    url: "#",
    sizeBytes: 180_000,
    uploadedAt: daysAgo(58),
  },
];

const mockFinancials: FinancialSummary = {
  totalInvoiced: 22700,
  totalPaid: 8200,
  outstanding: 14500,
  averageInvoice: 5675,
  lastPaymentDate: daysAgo(1),
  currency: "USD",
};

const mockProjectProgress: ProjectProgressSummary = {
  completed: 1,
  inProgress: 1,
  upcoming: 1,
  cancelled: 1,
};

/**
 * Fetches everything the client profile page needs.
 *
 * Replace this implementation with a Firestore read, e.g.:
 *   const snap = await getDoc(doc(db, "clients", clientUid));
 *   ...
 * Keep the return type identical so no component changes are required.
 */
export async function getClientProfile(
  clientUid: string
): Promise<ClientProfileData | null> {
  // Simulates a not-found client for any uid not equal to the mock's uid,
  // so the page's not-found handling can be exercised.
  if (clientUid !== mockClient.uid) {
    return null;
  }

  return {
    client: mockClient,
    projects: mockProjects,
    invoices: mockInvoices,
    activity: mockActivity,
    notes: mockNotes,
    files: mockFiles,
    financials: mockFinancials,
    projectProgress: mockProjectProgress,
  };
}
