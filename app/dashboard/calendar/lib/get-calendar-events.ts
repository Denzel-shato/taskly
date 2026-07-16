// app/dashboard/calendar/lib/get-calendar-events.ts
//
// Combines two different source collections (projects, invoices) into
// one unified event list. Client names are joined via the same batched
// lookup technique as get-projects-list.ts — one query for every distinct
// client involved, not a lookup per event.
//
// agencyId === the signed-in user's uid, same convention used throughout.

import {
  collection,
  query,
  where,
  getDocs,
  documentId,
} from "firebase/firestore";
import { db } from "../../../lib/firebase/client";
import {
  mapProjectDoc,
  mapInvoiceDoc,
} from "../../clients/[clientsUid]/lib/firestore-mappers";
import { getInvoiceDisplayStatus } from "../../clients/[clientsUid]/lib/invoice-helpers";
import type { ProjectDocument } from "../../clients/[clientsUid]/types/project";
import type { InvoiceDocument } from "../../clients/[clientsUid]/types/invoice";
import type { AgencyClientDocument } from "../../clients/[clientsUid]/types/agency-client";

export type CalendarEventType = "project_deadline" | "invoice_due";

export interface CalendarEvent {
  uid: string;
  type: CalendarEventType;
  title: string;
  date: Date;
  clientUid: string;
  clientName: string;
  href: string;
  /** Whether this should read as urgent (past due, not resolved) —
   *  drives color, same "derived not stored" reasoning as invoice
   *  overdue status elsewhere in the app. */
  isOverdue: boolean;
}

function isProjectOverdue(status: string, dueDate: Date): boolean {
  return (
    dueDate.getTime() < Date.now() &&
    status !== "completed" &&
    status !== "cancelled" &&
    status !== "archived"
  );
}

export async function getCalendarEvents(
  agencyId: string
): Promise<CalendarEvent[]> {
  const [projectsSnap, invoicesSnap] = await Promise.all([
    getDocs(
      query(collection(db, "projects"), where("agencyId", "==", agencyId))
    ),
    getDocs(
      query(collection(db, "invoices"), where("agencyId", "==", agencyId))
    ),
  ]);

  const projects = projectsSnap.docs
    .map((d) => mapProjectDoc(d.id, d.data() as ProjectDocument))
    .filter((p) => p.dueDate);

  const invoices = invoicesSnap.docs
    .map((d) => mapInvoiceDoc(d.id, d.data() as InvoiceDocument))
    .filter((inv) => inv.status !== "draft");

  if (projects.length === 0 && invoices.length === 0) return [];

  const clientUids = Array.from(
    new Set([
      ...projects.map((p) => p.clientUid),
      ...invoices.map((inv) => inv.clientUid),
    ])
  );
  const clientNameByUid = new Map<string, string>();

  for (let i = 0; i < clientUids.length; i += 30) {
    const chunk = clientUids.slice(i, i + 30);
    const clientsSnap = await getDocs(
      query(collection(db, "agencyClients"), where(documentId(), "in", chunk))
    );
    clientsSnap.docs.forEach((d) => {
      clientNameByUid.set(d.id, (d.data() as AgencyClientDocument).clientName);
    });
  }

  const projectEvents: CalendarEvent[] = projects.map((project) => ({
    uid: `project_${project.uid}`,
    type: "project_deadline",
    title: project.name,
    date: project.dueDate as Date,
    clientUid: project.clientUid,
    clientName: clientNameByUid.get(project.clientUid) ?? "Unknown client",
    href: `/dashboard/projects/${project.uid}`,
    isOverdue: isProjectOverdue(project.status, project.dueDate as Date),
  }));

  const invoiceEvents: CalendarEvent[] = invoices.map((invoice) => ({
    uid: `invoice_${invoice.uid}`,
    type: "invoice_due",
    title: invoice.number,
    date: invoice.dueDate,
    clientUid: invoice.clientUid,
    clientName: clientNameByUid.get(invoice.clientUid) ?? "Unknown client",
    href: invoice.projectUid
      ? `/dashboard/projects/${invoice.projectUid}`
      : `/dashboard/clients/${invoice.clientUid}`,
    isOverdue: getInvoiceDisplayStatus(invoice) === "overdue",
  }));

  return [...projectEvents, ...invoiceEvents];
}
