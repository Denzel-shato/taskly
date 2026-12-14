"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, FileText, MessageSquare, Users } from "lucide-react";
import type { ProjectProfileData } from "../../../clients/[clientsUid]/types/project";
import type { ProjectStatus, ProjectPriority } from "../../../clients/[clientsUid]/types/project";
import { getInvoiceDisplayStatus } from "../../../clients/[clientsUid]/lib/invoice-helpers";

const statusLabels: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};

const priorityLabels: Record<ProjectPriority, string> = {
  low: "Low priority",
  medium: "Medium priority",
  high: "High priority",
  urgent: "Urgent",
};

function formatDate(date?: Date) {
  return date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Not set";
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

function initials(name: string) {
  return name.split(/\s+/).map(part => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

export function ClientProjectDetailView({ data }: { data: ProjectProfileData }) {
  const { project, client, notes, invoices, financials } = data;
  const progress = Math.max(0, Math.min(100, project.progress));

  return (
    <div className="taskly-client-project-detail">
      <header className="taskly-client-project-detail__heading">
        <Link href="/dashboard/projects" className="taskly-client-back"><ArrowLeft size={15} aria-hidden="true" /> All projects</Link>
        <div className="taskly-client-project-detail__title-row">
          <div>
            <p className="taskly-eyebrow">Project workspace · {statusLabels[project.status]}</p>
            <h1>{project.name}</h1>
          </div>
          <Link href="/dashboard/messages" className="taskly-client-message-action"><MessageSquare size={15} aria-hidden="true" /> Message agency</Link>
        </div>
        {project.description ? <p className="taskly-client-project-detail__description">{project.description}</p> : null}
        <div className="taskly-client-project-detail__meta">
          <span>{priorityLabels[project.priority]}</span>
          <span><CalendarDays size={14} aria-hidden="true" /> Due {formatDate(project.dueDate)}</span>
          <span>Client · {client.name}</span>
        </div>
      </header>

      <section className="taskly-client-project-progress-panel" aria-labelledby="client-project-progress-title">
        <div className="taskly-client-panel__header">
          <div><p className="taskly-eyebrow">Delivery</p><h2 id="client-project-progress-title">Project progress</h2></div>
          <strong>{progress}%</strong>
        </div>
        <div className="taskly-client-project-progress-panel__body">
          <div className="taskly-client-project-progress-panel__track" role="progressbar" aria-label="Project completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: progress + "%" }} /></div>
          <div className="taskly-client-project-progress-panel__labels"><span>{statusLabels[project.status]}</span><span>{progress === 100 ? "Complete" : "Latest update"}</span></div>
        </div>
      </section>

      <div className="taskly-client-project-detail__grid">
        <section className="taskly-client-panel" aria-labelledby="client-project-team-title">
          <div className="taskly-client-panel__header">
            <div><p className="taskly-eyebrow">People</p><h2 id="client-project-team-title">Project team</h2></div>
          </div>
          {project.assignedTeam.length ? (
            <ul className="taskly-client-team-list">
              {project.assignedTeam.map(member => (
                <li key={member.uid}>
                  <span className="taskly-client-avatar">{initials(member.name)}</span>
                  <strong>{member.name}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <div className="taskly-client-empty taskly-client-empty--compact"><Users size={19} aria-hidden="true" /><strong>No team members listed</strong><p>Your agency has not assigned visible team members to this project.</p></div>
          )}
        </section>

        <section className="taskly-client-panel" aria-labelledby="client-project-financials-title">
          <div className="taskly-client-panel__header">
            <div><p className="taskly-eyebrow">Billing</p><h2 id="client-project-financials-title">Project financials</h2></div>
          </div>
          <div className="taskly-client-financial-summary">
            <div><span>Invoiced</span><strong>{formatCurrency(financials.totalInvoiced, financials.currency)}</strong></div>
            <div><span>Paid</span><strong>{formatCurrency(financials.totalPaid, financials.currency)}</strong></div>
            <div><span>Outstanding</span><strong>{formatCurrency(financials.outstanding, financials.currency)}</strong></div>
            <div><span>Average invoice</span><strong>{formatCurrency(financials.averageInvoice, financials.currency)}</strong></div>
          </div>
          {invoices.length ? (
            <ul className="taskly-client-invoice-list">
              {invoices.map(invoice => {
                const status = getInvoiceDisplayStatus(invoice);
                return (
                  <li key={invoice.uid}>
                    <span className="taskly-client-invoice-list__identity"><FileText size={15} aria-hidden="true" /><strong>{invoice.number}</strong></span>
                    <span className="taskly-client-invoice-list__amount">{formatCurrency(invoice.amount, invoice.currency)}</span>
                    <span className={"taskly-client-invoice-list__status is-" + status}>{status}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="taskly-client-financial-empty">No invoices have been issued for this project.</p>
          )}
        </section>
      </div>

      <section className="taskly-client-panel" aria-labelledby="client-project-notes-title">
        <div className="taskly-client-panel__header">
          <div><p className="taskly-eyebrow">Updates</p><h2 id="client-project-notes-title">Project notes</h2></div>
          <Link href="/dashboard/messages" className="taskly-client-text-link">Ask a question <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>
        {notes.length ? (
          <ol className="taskly-client-project-notes">
            {notes.map(note => (
              <li key={note.uid}>
                <div><strong>{note.author.name}</strong><time>{formatDate(note.createdAt)}</time></div>
                <p>{note.content}</p>
              </li>
            ))}
          </ol>
        ) : (
          <div className="taskly-client-empty taskly-client-empty--compact"><CheckCircle2 size={19} aria-hidden="true" /><strong>No project notes yet</strong><p>Updates from your agency will appear here.</p></div>
        )}
      </section>
    </div>
  );
}
