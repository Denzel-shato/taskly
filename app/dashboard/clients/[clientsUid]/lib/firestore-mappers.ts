// lib/firestore-mappers.ts
//
// Converts real Firestore document shapes into the UI-facing types
// (Client, ClientProject, Invoice, ClientNote) that every component
// already expects. Keeping this mapping in one place means a doc shape
// change only requires updating one function, not every component.

import type { Timestamp } from "firebase/firestore";
import type {
  Client,
  ClientProject,
  ClientNote,
  ClientMessage,
  Invoice,
} from "../types/client";
import type { AgencyClientDocument } from "../types/agency-client";
import type { ProjectDocument } from "../types/project";
import type { InvoiceDocument } from "../types/invoice";
import type { NoteDocument } from "../types/note";
import type { MessageDocument } from "../types/message";

function toDate(ts: Timestamp | null | undefined): Date | undefined {
  return ts ? ts.toDate() : undefined;
}

export function mapAgencyClientDoc(
  id: string,
  doc: AgencyClientDocument
): Client {
  return {
    uid: id,
    agencyId: doc.agencyId,
    userId: doc.clientUserId,
    name: doc.clientName,
    email: doc.clientEmail,
    company: doc.company || undefined,
    phone: doc.phone || undefined,
    status: doc.status,
    notes: doc.notes || undefined,
    address: doc.address || undefined,
    website: doc.website || undefined,
    timezone: doc.timezone || undefined,
    industry: doc.industry || undefined,
    tags: doc.tags,
    createdAt: toDate(doc.createdAt) ?? new Date(),
    activatedAt: toDate(doc.activatedAt) ?? null,
    // accountManager/healthScore still have no home in AgencyClientDocument.
  };
}

export function mapProjectDoc(id: string, doc: ProjectDocument): ClientProject {
  return {
    uid: id,
    clientUid: doc.clientId,
    name: doc.name,
    description: doc.description || undefined,
    status: doc.status,
    priority: doc.priority,
    progress: doc.progress,
    dueDate: toDate(doc.dueDate),
    // Array.isArray guard, not just `?? []` — at least one real document
    // has assignedTeam present but NOT as an array (likely written by an
    // older code path with a different shape, e.g. a map/object keyed by
    // userId instead of a list). A null/undefined check alone doesn't
    // catch that case; `.map` still isn't callable on a non-array value.
    assignedTeam: (Array.isArray(doc.assignedTeam) ? doc.assignedTeam : []).map(
      (member) => ({
        uid: member.userId,
        name: member.name,
        avatarUrl: member.avatarUrl ?? undefined,
      })
    ),
    archived: doc.archived,
    createdAt: toDate(doc.createdAt) ?? new Date(),
  };
}

export function mapInvoiceDoc(id: string, doc: InvoiceDocument): Invoice {
  return {
    uid: id,
    clientUid: doc.clientId,
    projectUid: doc.projectId,
    number: doc.number,
    lineItems: doc.lineItems,
    amount: doc.amount,
    currency: doc.currency,
    status: doc.status,
    notes: doc.notes || undefined,
    issuedDate: toDate(doc.issuedDate),
    dueDate: toDate(doc.dueDate) ?? new Date(),
    paidDate: toDate(doc.paidDate),
  };
}

export function mapNoteDoc(id: string, doc: NoteDocument): ClientNote {
  return {
    uid: id,
    clientUid: doc.clientId,
    projectUid: doc.projectId,
    author: {
      uid: doc.authorId,
      name: doc.authorName,
      avatarUrl: doc.authorAvatarUrl ?? undefined,
    },
    content: doc.content,
    attachmentCount: doc.attachmentCount,
    createdAt: toDate(doc.createdAt) ?? new Date(),
  };
}

export function mapMessageDoc(id: string, doc: MessageDocument): ClientMessage {
  return {
    uid: id,
    clientUid: doc.clientId,
    sender: {
      uid: doc.senderId,
      name: doc.senderName,
      avatarUrl: doc.senderAvatarUrl ?? undefined,
      type: doc.senderType,
    },
    content: doc.content,
    attachments: doc.attachments ?? [],
    createdAt: toDate(doc.createdAt) ?? new Date(),
  };
}
