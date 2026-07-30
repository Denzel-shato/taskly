// lib/derive-activity.ts
//
// No dedicated `activity` collection exists yet (see the TODO this
// replaces in get-client-profile.ts). Instead, this derives a merged,
// time-sorted timeline directly from data already being fetched anyway
// (projects, invoices, notes) — no extra reads, no new writes.
//
// Known limitation: ProjectDocument and InvoiceDocument don't carry a
// "created by" field today, so project/invoice entries fall back to a
// generic actor. Notes DO have a real author (ClientNote.author), so
// those are attributed correctly. If real attribution on project/invoice
// activity matters, that means adding a createdBy/actorId field when
// those docs are written (project-mutations.ts / invoice-mutations.ts)
// — a schema decision, not something to guess at here.

import type {
  ClientActivity,
  ClientProject,
  Invoice,
  ClientNote,
} from "../types/client";

const FALLBACK_ACTOR = { uid: "system", name: "Agency Team" };

function projectActor(project: ClientProject) {
  return project.assignedTeam[0] ?? FALLBACK_ACTOR;
}

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

export function deriveClientActivity(
  projects?: ClientProject[],
  invoices?: Invoice[],
  notes?: ClientNote[]
): ClientActivity[] {
  const activity: ClientActivity[] = [];

  for (const project of projects ??[]) {
    activity.push({
      uid: `project-created-${project.uid}`,
      clientUid: project.clientUid,
      type: "project_created",
      actor: projectActor(project),
      description: project.name,
      createdAt: project.createdAt,
    });
  }

  for (const invoice of invoices ?? []) {
    // Drafts that were never sent have no issuedDate, and Invoice has no
    // other reliable "doc created at" timestamp today — nothing to log
    // for those until they're actually sent.
    if (invoice.issuedDate) {
      activity.push({
        uid: `invoice-created-${invoice.uid}`,
        clientUid: invoice.clientUid,
        type: "invoice_created",
        actor: FALLBACK_ACTOR,
        description: `Invoice ${invoice.number} · ${
          invoice.currency
        } ${invoice.amount.toFixed(2)}`,
        createdAt: invoice.issuedDate,
      });
    }
    if (invoice.paidDate) {
      activity.push({
        uid: `invoice-paid-${invoice.uid}`,
        clientUid: invoice.clientUid,
        type: "invoice_paid",
        actor: FALLBACK_ACTOR,
        description: `Invoice ${invoice.number} · ${
          invoice.currency
        } ${invoice.amount.toFixed(2)}`,
        createdAt: invoice.paidDate,
      });
    }
  }

  for (const note of notes ?? []) {
    activity.push({
      uid: `note-added-${note.uid}`,
      clientUid: note.clientUid,
      type: "comment_added",
      actor: note.author,
      description: truncate(note.content, 140),
      createdAt: note.createdAt,
    });
  }

  return activity.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
