"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, Mail, MapPin, Phone } from "lucide-react";
import type { Invoice, ClientNote, ClientProject } from "../../../clients/[clientsUid]/types/client";
import type { ProjectProfileData } from "../../../clients/[clientsUid]/types/project";
import { ProjectHeader } from "./ProjectHeader";
import { ProjectStatusCard } from "./ProjectStatusCard";
import { ProjectTeamCard } from "./ProjectTeamCard";
import { ProjectCommentsCard } from "./ProjectCommentsCard";
import { ProjectFinancialsCard } from "./ProjectFinancialsCard";
import styles from "./AgencyProjectDetail.module.css";

interface AgencyProjectDetailViewProps {
  data: ProjectProfileData;
  onProjectUpdated: (patch: Partial<ClientProject>) => void;
  onTeamUpdated: (assignedTeam: ClientProject["assignedTeam"]) => void;
  onNoteAdded: (note: ClientNote) => void;
  onInvoiceCreated: (invoice: Invoice) => void;
  onSendInvoice: (invoice: Invoice) => Promise<void>;
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

function formatDate(date?: Date) {
  return date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Not set";
}

function ClientDetailsCard({ data }: { data: ProjectProfileData }) {
  const { client } = data;
  return (
    <section className={styles.card + " " + styles.clientCard} aria-labelledby="agency-project-client-title">
      <header className={styles.cardHeader}>
        <div>
          <p className={styles.cardEyebrow}>Client relationship</p>
          <h2 className={styles.cardTitle} id="agency-project-client-title">Client</h2>
        </div>
        <Link href={"/dashboard/clients/" + client.uid} className={styles.cardTextLink}>
          Client file <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </header>
      <div className={styles.cardContent}>
        <div className={styles.clientDetails}>
          <strong className={styles.clientName}>{client.name}</strong>
          {client.company ? <p className={styles.clientCompany}>{client.company}</p> : null}
          {client.email ? <a className={styles.clientContact} href={"mailto:" + client.email}><Mail size={13} aria-hidden="true" />{client.email}</a> : null}
          {client.phone ? <a className={styles.clientContact} href={"tel:" + client.phone.replace(/[^\d+]/g, "")}><Phone size={13} aria-hidden="true" />{client.phone}</a> : null}
          {client.address ? <p className={styles.clientAddress}><MapPin size={13} aria-hidden="true" />{client.address}</p> : null}
          {!client.email && !client.phone && !client.address ? (
            <p className={styles.clientAddress}><Building2 size={13} aria-hidden="true" />Client contact details have not been added.</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function AgencyProjectDetailView({
  data,
  onProjectUpdated,
  onTeamUpdated,
  onNoteAdded,
  onInvoiceCreated,
  onSendInvoice,
}: AgencyProjectDetailViewProps) {
  const progress = Math.max(0, Math.min(100, Number.isFinite(data.project.progress) ? data.project.progress : 0));
  const dueDate = data.project.dueDate;
  const invoiceCount = data.invoices.length;

  return (
    <main className={styles.page}>
      <ProjectHeader project={data.project} client={data.client} />

      <section className={styles.summary} aria-label="Project overview">
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Progress</span>
          <strong className={styles.summaryValue}>{progress}%</strong>
          <small className={styles.summaryNote}>Current completion</small>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Due date</span>
          <strong className={styles.summaryValue}>{formatDate(dueDate)}</strong>
          <small className={styles.summaryNote}>Target delivery</small>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Invoices</span>
          <strong className={styles.summaryValue}>{invoiceCount}</strong>
          <small className={styles.summaryNote}>For this project</small>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryLabel}>Outstanding</span>
          <strong className={styles.summaryValue}>{formatCurrency(data.financials.outstanding, data.financials.currency)}</strong>
          <small className={styles.summaryNote}>Remaining to collect</small>
        </div>
      </section>

      <div className={styles.layout}>
        <ProjectFinancialsCard
          className={styles.financialsCard}
          clientUid={data.client.uid}
          projectUid={data.project.uid}
          financials={data.financials}
          invoices={data.invoices}
          onInvoiceCreated={onInvoiceCreated}
          onSendInvoice={onSendInvoice}
        />
        <ProjectStatusCard
          className={styles.statusCard}
          project={data.project}
          onUpdated={onProjectUpdated}
        />
        <ProjectTeamCard
          className={styles.teamCard}
          project={data.project}
          onUpdated={onTeamUpdated}
        />
        <ProjectCommentsCard
          className={styles.commentsCard}
          projectUid={data.project.uid}
          clientUid={data.client.uid}
          notes={data.notes}
          onNoteAdded={onNoteAdded}
        />
        <ClientDetailsCard data={data} />
      </div>
    </main>
  );
}
