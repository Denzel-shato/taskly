"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Plus } from "lucide-react";
import { formatCurrency, formatDate } from "../lib/format";
import { getInvoiceDisplayStatus } from "../lib/invoice-helpers";
import { describeSendError } from "../lib/invoice-delivery";
import type { ActivityType, ClientProfileData, Invoice, ProjectStatus } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";
import styles from "./ClientFile.module.css";

interface ClientFileProps {
  data: ClientProfileData;
  permissions: ClientPagePermissions;
  onCreateProject: () => void;
  onCreateInvoice: () => void;
  onAddNote: (content: string) => Promise<void>;
  onSendInvoice: (invoice: Invoice) => Promise<void>;
  onMarkInvoiceAsPaid: (invoice: Invoice) => Promise<void>;
}

const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};
const PROJECT_STATUS_ORDER: Record<ProjectStatus, number> = {
  in_progress: 0, upcoming: 1, completed: 2, cancelled: 3, archived: 4,
};
const ACTIVITY_LABEL: Record<ActivityType, string> = {
  project_created: "Project created",
  project_updated: "Project updated",
  invoice_created: "Invoice sent",
  invoice_paid: "Invoice paid",
  task_completed: "Task completed",
  comment_added: "Note added",
  user_invited: "User invited",
  client_updated: "Client information changed",
  payment_received: "Payment received",
};

function projectStatus(project: ClientProfileData["projects"][number]): string {
  if (project.archived || project.status === "archived") return "Archived";
  return PROJECT_STATUS_LABEL[project.status];
}
function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  const kb = bytes / 1024;
  if (kb < 1024) return Math.round(kb) + " KB";
  return (kb / 1024).toFixed(1) + " MB";
}
function overdueDays(invoice: Invoice): number {
  return Math.max(1, Math.floor((Date.now() - invoice.dueDate.getTime()) / 86_400_000));
}
function invoiceStatusLabel(invoice: Invoice): string {
  const status = getInvoiceDisplayStatus(invoice);
  if (status === "overdue") {
    const days = overdueDays(invoice);
    return "Overdue by " + days + (days === 1 ? " day" : " days");
  }
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function SectionHeading({ id, title, count, href, action }: {
  id: string; title: string; count?: number; href?: string; action?: ReactNode;
}) {
  return (
    <div className={styles.sectionHeading}>
      <h2 id={id}>{title}</h2>
      <div className={styles.sectionHeadingMeta}>
        {typeof count === "number" && href ? (
          <Link href={href} className={styles.sectionAction}>All {count}<ArrowUpRight size={12} aria-hidden="true" /></Link>
        ) : typeof count === "number" ? <span>{count}</span> : null}
        {action}
      </div>
    </div>
  );
}

export function ClientFile({ data, permissions, onCreateProject, onCreateInvoice, onAddNote, onSendInvoice, onMarkInvoiceAsPaid }: ClientFileProps) {
  const [pendingInvoiceUid, setPendingInvoiceUid] = useState<string | null>(null);
  const [invoiceActionError, setInvoiceActionError] = useState<string | null>(null);
  const [composingNote, setComposingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  const projects = [...data.projects].sort((a, b) =>
    PROJECT_STATUS_ORDER[a.status] - PROJECT_STATUS_ORDER[b.status] ||
    (a.dueDate?.getTime() ?? Number.POSITIVE_INFINITY) - (b.dueDate?.getTime() ?? Number.POSITIVE_INFINITY)
  );
  const invoices = [...data.invoices].sort((a, b) => {
    const order = { draft: 0, sent: 1, paid: 2 };
    return order[a.status] - order[b.status] ||
      (b.issuedDate?.getTime() ?? b.dueDate.getTime()) - (a.issuedDate?.getTime() ?? a.dueDate.getTime());
  });
  const notes = [...data.notes].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const activity = [...data.activity].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const files = [...data.files].sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());

  const inProgressCount = projects.filter((project) => project.status === "in_progress").length;
  const overdueInvoices = invoices.filter((invoice) => getInvoiceDisplayStatus(invoice) === "overdue");
  const overdueAmount = overdueInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const billedCount = invoices.filter((invoice) => invoice.status !== "draft").length;

  const indexItems = [
    { id: "overview", label: "Overview", meta: "" },
    { id: "projects", label: "Projects", meta: inProgressCount ? inProgressCount + " in progress" : projects.length + " total" },
    { id: "invoices", label: "Invoices", meta: overdueInvoices.length ? overdueInvoices.length + " overdue" : invoices.length + " total" },
    { id: "notes", label: "Notes", meta: String(notes.length) },
    { id: "activity", label: "Activity", meta: String(activity.length) },
    { id: "files", label: "Files", meta: String(files.length) },
  ];

  async function handleSendInvoice(invoice: Invoice) {
    setPendingInvoiceUid(invoice.uid);
    setInvoiceActionError(null);
    try { await onSendInvoice(invoice); }
    catch (error) {
      console.error("[ClientFile] send invoice failed:", error);
      setInvoiceActionError(describeSendError(error));
    } finally { setPendingInvoiceUid(null); }
  }
  async function handleMarkInvoiceAsPaid(invoice: Invoice) {
    setPendingInvoiceUid(invoice.uid);
    setInvoiceActionError(null);
    try { await onMarkInvoiceAsPaid(invoice); }
    catch (error) {
      console.error("[ClientFile] mark invoice paid failed:", error);
      setInvoiceActionError("Couldn't mark this invoice as paid. Please try again.");
    } finally { setPendingInvoiceUid(null); }
  }
  async function handleNoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = noteDraft.trim();
    if (!content || !permissions.canAddNote) return;
    setSavingNote(true);
    setNoteError(null);
    try {
      await onAddNote(content);
      setNoteDraft("");
      setComposingNote(false);
    } catch (error) {
      console.error("[ClientFile] add note failed:", error);
      setNoteError("Couldn't save this note. Please try again.");
    } finally { setSavingNote(false); }
  }

  return (
    <div className={styles.fileLayout}>
      <nav className={styles.index} aria-label="Client file sections">
        {indexItems.map((item) => (
          <a key={item.id} href={"#" + item.id} className={styles.indexLink}>
            <span className={styles.indexLabel}>{item.label}</span>
            {item.meta ? <span className={styles.indexMeta}>{item.meta}</span> : null}
          </a>
        ))}
      </nav>

      <div className={styles.record}>
        <section id="overview" className={styles.financialStrip} aria-labelledby="client-financial-position">
          <h2 id="client-financial-position" className={styles.srOnly}>Financial position</h2>
          <div className={styles.financialItem}>
            <span className={styles.financialLabel}>Billed</span>
            <strong className={styles.financialValue}>{formatCurrency(data.financials.totalInvoiced, data.financials.currency)}</strong>
            <small className={styles.financialNote}>{billedCount} invoices, drafts excluded</small>
          </div>
          <div className={styles.financialItem}>
            <span className={styles.financialLabel}>Paid</span>
            <strong className={styles.financialValue}>{formatCurrency(data.financials.totalPaid, data.financials.currency)}</strong>
            <small className={styles.financialNote}>{data.financials.lastPaymentDate ? "Last payment " + formatDate(data.financials.lastPaymentDate) : "No payments recorded"}</small>
          </div>
          <div className={styles.financialItem}>
            <span className={styles.financialLabel}>Outstanding</span>
            <strong className={styles.financialValue}>{formatCurrency(data.financials.outstanding, data.financials.currency)}</strong>
            <small className={styles.financialNote}>{overdueAmount > 0 ? formatCurrency(overdueAmount, data.financials.currency) + " of it overdue" : "No overdue invoices"}</small>
          </div>
        </section>

        <section id="projects" className={styles.section} aria-labelledby="client-projects-heading">
          <SectionHeading id="client-projects-heading" title="Projects" count={projects.length} href="/dashboard/projects" />
          {projects.length === 0 ? (
            <div className={styles.emptyState}>
              <strong>No projects yet</strong>
              <p>Projects created for this client will appear here.</p>
              {permissions.canCreateProject ? <button type="button" className={styles.emptyAction} onClick={onCreateProject}><Plus size={13} aria-hidden="true" />Create project</button> : null}
            </div>
          ) : (
            <table className={styles.dataTable + " " + styles.projectTable}>
              <caption className={styles.srOnly}>Projects for {data.client.name}</caption>
              <thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col">Priority</th><th scope="col">Progress</th><th scope="col">Due</th></tr></thead>
              <tbody>
                {projects.map((project) => {
                  const progress = Number.isFinite(project.progress) ? Math.max(0, Math.min(100, project.progress)) : 0;
                  return (
                    <tr key={project.uid}>
                      <td data-label="Project"><Link href={"/dashboard/projects/" + project.uid} className={styles.recordLink}>{project.name}</Link></td>
                      <td data-label="Status"><span className={styles.projectStatus}>{projectStatus(project)}</span></td>
                      <td data-label="Priority"><span className={styles.priorityText}>{project.priority.charAt(0).toUpperCase() + project.priority.slice(1)}</span></td>
                      <td data-label="Progress"><div className={styles.progressValue}><span className={styles.progressTrack} role="meter" aria-label={project.name + " progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: progress + "%" }} /></span><span>{progress}%</span></div></td>
                      <td data-label="Due"><span className={styles.dueText}>{project.dueDate ? formatDate(project.dueDate) : "No due date"}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <section id="invoices" className={styles.section} aria-labelledby="client-invoices-heading">
          <SectionHeading id="client-invoices-heading" title="Invoices" count={invoices.length} href="/dashboard/invoices" action={permissions.canCreateInvoice ? <button type="button" className={styles.sectionAction} onClick={onCreateInvoice}><Plus size={12} aria-hidden="true" />Create invoice</button> : undefined} />
          {invoiceActionError ? <p className={styles.invoiceActionError} role="alert">{invoiceActionError}</p> : null}
          {invoices.length === 0 ? (
            <div className={styles.emptyState}>
              <strong>No invoices yet</strong><p>Invoices billed to this client will appear here.</p>
              {permissions.canCreateInvoice ? <button type="button" className={styles.emptyAction} onClick={onCreateInvoice}><Plus size={13} aria-hidden="true" />Create invoice</button> : null}
            </div>
          ) : (
            <table className={styles.dataTable + " " + styles.invoiceTable}>
              <caption className={styles.srOnly}>Invoices for {data.client.name}</caption>
              <thead><tr><th scope="col">Invoice</th><th scope="col">Status</th><th scope="col">Due</th><th scope="col">Amount</th><th scope="col">Action</th></tr></thead>
              <tbody>
                {invoices.map((invoice) => {
                  const displayStatus = getInvoiceDisplayStatus(invoice);
                  const pending = pendingInvoiceUid === invoice.uid;
                  return (
                    <tr key={invoice.uid}>
                      <td data-label="Invoice" className={styles.invoiceIdentity}><Link href={"/dashboard/invoices/" + invoice.uid} className={styles.recordLink}>{invoice.number}</Link><small>{invoice.lineItems.length} {invoice.lineItems.length === 1 ? "item" : "items"}</small></td>
                      <td data-label="Status"><span className={styles.statusWord + (displayStatus === "overdue" ? " " + styles.statusAlert : "")}>{invoiceStatusLabel(invoice)}</span></td>
                      <td data-label="Due"><span className={styles.dueText}>{formatDate(invoice.dueDate)}</span></td>
                      <td data-label="Amount" className={styles.moneyCell}>{formatCurrency(invoice.amount, invoice.currency)}</td>
                      <td data-label="Action">
                        {invoice.status === "draft" ? <button type="button" className={styles.rowAction} disabled={pending} aria-label={"Send " + invoice.number} onClick={() => void handleSendInvoice(invoice)}>{pending ? "Sending…" : "Send"}</button>
                          : invoice.status === "sent" ? <button type="button" className={styles.rowAction} disabled={pending} aria-label={"Mark " + invoice.number + " as paid"} onClick={() => void handleMarkInvoiceAsPaid(invoice)}>{pending ? "Saving…" : "Mark as paid"}</button> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <section id="notes" className={styles.section} aria-labelledby="client-notes-heading">
          <SectionHeading id="client-notes-heading" title="Notes" count={notes.length} action={permissions.canAddNote && !composingNote ? <button type="button" className={styles.noteButton} onClick={() => setComposingNote(true)}><Plus size={12} aria-hidden="true" />Add note</button> : undefined} />
          {notes.length === 0 && !composingNote ? (
            <div className={styles.emptyState}>
              <strong>No notes yet</strong><p>Keep useful context and decisions about this client together here.</p>
              {permissions.canAddNote ? <button type="button" className={styles.emptyAction} onClick={() => setComposingNote(true)}><Plus size={13} aria-hidden="true" />Add note</button> : null}
            </div>
          ) : (
            <div className={styles.notesList}>
              {notes.map((note) => {
                const project = note.projectUid ? data.projects.find((item) => item.uid === note.projectUid) : undefined;
                return (
                  <article key={note.uid} className={styles.note}>
                    <div className={styles.noteMeta}><strong>{note.author.name}</strong><time dateTime={note.createdAt.toISOString()}>{formatDate(note.createdAt)}</time></div>
                    {project ? <p className={styles.noteProject}>Project · <Link href={"/dashboard/projects/" + project.uid}>{project.name}</Link></p> : null}
                    <p className={styles.noteBody}>{note.content}</p>
                  </article>
                );
              })}
            </div>
          )}
          {composingNote ? (
            <form className={styles.composer} onSubmit={handleNoteSubmit}>
              <label htmlFor="client-file-note">New client note</label>
              <textarea id="client-file-note" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="Record a decision, preference or useful context…" required />
              <div className={styles.composerFooter}>
                {noteError ? <p className={styles.composerError} role="alert">{noteError}</p> : <span />}
                <div className={styles.composerButtons}>
                  <button type="button" className={styles.composerButton} disabled={savingNote} onClick={() => { setComposingNote(false); setNoteDraft(""); setNoteError(null); }}>Cancel</button>
                  <button type="submit" className={styles.composerButton + " " + styles.composerButtonPrimary} disabled={!noteDraft.trim() || savingNote}>{savingNote ? "Saving…" : "Save note"}</button>
                </div>
              </div>
            </form>
          ) : null}
        </section>

        <section id="activity" className={styles.section} aria-labelledby="client-activity-heading">
          <SectionHeading id="client-activity-heading" title="Activity" count={activity.length} />
          {activity.length === 0 ? (
            <div className={styles.emptyState}><strong>No activity yet</strong><p>Updates to this client’s projects, invoices and notes will appear here.</p></div>
          ) : (
            <ol className={styles.activityList}>
              {activity.map((item) => (
                <li key={item.uid} className={styles.activityRow}>
                  <time dateTime={item.createdAt.toISOString()}>{formatShortDate(item.createdAt)}</time>
                  <div className={styles.activityCopy}>
                    <strong>{ACTIVITY_LABEL[item.type]}</strong>
                    {item.type === "comment_added" ? <span> by {item.actor.name}</span> : null}
                    {item.description ? <p>{item.description}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section id="files" className={styles.section} aria-labelledby="client-files-heading">
          <SectionHeading id="client-files-heading" title="Shared files" count={files.length} />
          {files.length === 0 ? (
            <div className={styles.emptyState}><strong>No files shared yet</strong><p>Files attached to messages with this client will appear here.</p></div>
          ) : (
            <ul className={styles.fileList}>
              {files.map((file) => (
                <li key={file.uid} className={styles.fileRow}>
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className={styles.fileLink}><FileText size={14} aria-hidden="true" /><span>{file.name}</span></a>
                  <span className={styles.fileMeta}>{formatFileSize(file.sizeBytes)} · {formatDate(file.uploadedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
