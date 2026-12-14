"use client";

import Link from "next/link";
import {
  ArrowUpRight, BriefcaseBusiness, FileText, FolderKanban, MessageSquare,
  ReceiptText, Users, Wallet, UserRoundPlus,
  History, Inbox, CalendarDays
} from "lucide-react";
import type { DashboardOverview } from "./lib/get-dashboard-overview";
import type { Profile } from "./page";
import type { ActivityItem, ActivityType, PaymentItem } from "./types/dashboard";
import ClientStatusBadge from "./clients/ClientStatusBadge";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function currency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function Metric({ label, value, detail, icon: Icon }: {
  label: string; value: string; detail: string; icon: typeof Users;
}) {
  return (
    <article className="taskly-agency-metric">
      <div className="taskly-agency-metric__top">
        <span>{label}</span>
        <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

const activityIcons: Record<ActivityType, typeof ReceiptText> = {
  invoice_sent: ReceiptText,
  client_registered: UserRoundPlus,
  message_received: MessageSquare,
  project_approved: FolderKanban,
  payment_received: Wallet,
};

function ActivityPanel({ items }: { items: ActivityItem[] }) {
  return (
    <section className="taskly-agency-panel" aria-labelledby="agency-activity-title">
      <div className="taskly-agency-panel__header">
        <div><p className="taskly-eyebrow">The latest</p><h2 id="agency-activity-title">Recent activity</h2></div>
      </div>
      {items.length ? (
        <ol className="taskly-agency-activity">
          {items.slice(0, 6).map(item => {
            const Icon = activityIcons[item.type];
            return <li key={item.id}>
              <span className="taskly-agency-activity__icon"><Icon size={16} strokeWidth={1.7} aria-hidden="true" /></span>
              <div className="taskly-agency-activity__copy">
                <strong>{item.title}</strong>
                <p>{item.description || "Workspace update"}</p>
              </div>
              <time>{item.time}</time>
            </li>;
          })}
        </ol>
      ) : (
        <div className="taskly-agency-empty"><History size={20} aria-hidden="true" /><strong>No activity yet</strong><p>Project and invoice updates will appear here.</p></div>
      )}
    </section>
  );
}

function RecentClientsPanel({ clients }: { clients: NonNullable<DashboardOverview["recentClients"]> }) {
  return (
    <section className="taskly-agency-panel taskly-agency-panel--clients" aria-labelledby="agency-clients-title">
      <div className="taskly-agency-panel__header">
        <div><p className="taskly-eyebrow">Relationships</p><h2 id="agency-clients-title">Recent clients</h2></div>
        <Link href="/dashboard/clients" className="taskly-agency-text-link">All clients <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      {clients.length ? (
        <>
          <div className="taskly-agency-client-table" role="table" aria-label="Recent clients">
            <div className="taskly-agency-client-row taskly-agency-client-row--head" role="row">
              <span role="columnheader">Client</span><span role="columnheader">Status</span><span role="columnheader">Added</span>
            </div>
            {clients.slice(0, 5).map(client => (
              <div role="row" className="taskly-agency-client-row" key={client.id}>
                <span className="taskly-agency-client-identity" role="cell">
                  <Link href={"/dashboard/clients/" + client.id} className="taskly-agency-client-link">
                    <span className="taskly-agency-avatar" aria-hidden="true">{client.initials}</span>
                    <span className="taskly-agency-client-copy"><strong>{client.name}</strong><small>{client.company || client.email}</small></span>
                  </Link>
                </span>
                <span role="cell"><ClientStatusBadge status={client.status} /></span>
                <span role="cell" className="taskly-agency-client-date">{client.dateJoined}</span>
              </div>
            ))}
          </div>
          <div className="taskly-agency-mobile-clients">
            {clients.slice(0, 5).map(client => (
              <Link href={"/dashboard/clients/" + client.id} key={client.id} className="taskly-agency-mobile-client">
                <span className="taskly-agency-avatar" aria-hidden="true">{client.initials}</span>
                <span className="taskly-agency-client-copy"><strong>{client.name}</strong><small>{client.company || client.email}</small></span>
                <ClientStatusBadge status={client.status} />
              </Link>
            ))}
          </div>
        </>
      ) : (
        <div className="taskly-agency-empty"><Users size={20} aria-hidden="true" /><strong>Your client list starts here</strong><p>Add a client to keep projects, invoices and conversations connected.</p><Link href="/dashboard/clients" className="taskly-agency-inline-action">Add your first client</Link></div>
      )}
    </section>
  );
}

function MessagesPanel({ items }: { items: NonNullable<DashboardOverview["messages"]> }) {
  return (
    <section className="taskly-agency-panel" aria-labelledby="agency-messages-title">
      <div className="taskly-agency-panel__header">
        <div><p className="taskly-eyebrow">Stay in touch</p><h2 id="agency-messages-title">Latest conversations</h2></div>
        <Link href="/dashboard/messages" className="taskly-agency-text-link">Inbox <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      {items.length ? <ul className="taskly-agency-simple-list">
        {items.slice(0, 4).map(item => <li key={item.id}>
          <span className="taskly-agency-avatar" aria-hidden="true">{item.initials}</span>
          <span className="taskly-agency-simple-copy"><strong>{item.sender}</strong><small>{item.preview}</small></span>
          <time>{item.time}</time>
        </li>)}
      </ul> : <div className="taskly-agency-empty taskly-agency-empty--compact"><Inbox size={19} aria-hidden="true" /><strong>No conversations yet</strong><p>Messages from clients will appear here.</p></div>}
    </section>
  );
}

function DocumentsPanel({ items }: { items: NonNullable<DashboardOverview["documents"]> }) {
  return (
    <section className="taskly-agency-panel" aria-labelledby="agency-documents-title">
      <div className="taskly-agency-panel__header">
        <div><p className="taskly-eyebrow">Shared workspace</p><h2 id="agency-documents-title">Recent files</h2></div>
        <Link href="/dashboard/documents" className="taskly-agency-text-link">Files <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      {items.length ? <ul className="taskly-agency-simple-list">
        {items.slice(0, 4).map(item => <li key={item.id}>
          <span className="taskly-agency-file-icon"><FileText size={17} aria-hidden="true" /></span>
          <span className="taskly-agency-simple-copy"><strong>{item.name}</strong><small>{item.size} · {item.updatedAt}</small></span>
        </li>)}
      </ul> : <div className="taskly-agency-empty taskly-agency-empty--compact"><FileText size={19} aria-hidden="true" /><strong>No shared files yet</strong><p>Documents uploaded to client work will appear here.</p></div>}
    </section>
  );
}

function InvoicePanel({ items }: { items: PaymentItem[] }) {
  return (
    <section className="taskly-agency-panel" aria-labelledby="agency-invoices-title">
      <div className="taskly-agency-panel__header">
        <div><p className="taskly-eyebrow">Accounts</p><h2 id="agency-invoices-title">Invoice activity</h2></div>
        <Link href="/dashboard/invoices" className="taskly-agency-text-link">Invoices <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      {items.length ? <ul className="taskly-agency-invoice-list">
        {items.slice(0, 4).map(item => <li key={item.id}>
          <span className="taskly-agency-invoice-icon"><ReceiptText size={17} aria-hidden="true" /></span>
          <span className="taskly-agency-simple-copy"><strong>{item.client}</strong><small>{item.date}</small></span>
          <span className="taskly-agency-invoice-amount">{currency(item.amount)}</span>
          <span className={"taskly-agency-invoice-state is-" + item.status}>{item.status === "paid" ? "Paid" : item.status === "pending" ? "Pending" : "Failed"}</span>
        </li>)}
      </ul> : <div className="taskly-agency-empty taskly-agency-empty--compact"><ReceiptText size={19} aria-hidden="true" /><strong>No invoice activity yet</strong><p>Invoices you send and payments you record will appear here.</p></div>}
    </section>
  );
}

function LoadingDashboard() {
  return <div className="taskly-agency-dashboard">
    <div className="taskly-agency-heading"><div className="taskly-agency-skeleton taskly-agency-skeleton--title" /><div className="taskly-agency-skeleton taskly-agency-skeleton--copy" /></div>
    <div className="taskly-agency-metrics">{[1,2,3,4].map(i => <div key={i} className="taskly-agency-skeleton taskly-agency-skeleton--metric" />)}</div>
    <div className="taskly-agency-grid"><div className="taskly-agency-skeleton taskly-agency-skeleton--panel" /><div className="taskly-agency-skeleton taskly-agency-skeleton--panel" /></div>
  </div>;
}

export default function AgencyDashboardView({ profile, overview, loading }: {
  profile: Profile; overview: DashboardOverview | null; loading: boolean;
}) {
  if (loading) return <LoadingDashboard />;
  if (!overview) return <div className="taskly-agency-dashboard"><section className="taskly-agency-panel"><p className="taskly-eyebrow">Workspace</p><h1>We couldn’t load your overview.</h1><p>Refresh the page to try again. Your client and project records have not been changed.</p></section></div>;

  const values = new Map(overview.statCards.map(card => [card.id, card.value]));
  const firstName = profile.fullName.trim().split(/\s+/)[0] || "there";

  return (
    <div className="taskly-agency-dashboard">
      <header className="taskly-agency-heading">
        <div>
          <p className="taskly-eyebrow">Your workspace · Overview</p>
          <h1>{greeting()}, {firstName}.</h1>
          <p>A clear view of your client relationships and the work moving forward.</p>
        </div>
        <div className="taskly-agency-heading__context">
          <BriefcaseBusiness size={16} aria-hidden="true" />
          <span>{profile.companyName || "Agency workspace"}</span>
        </div>
      </header>

      <section className="taskly-agency-metrics" aria-label="Workspace summary">
        <Metric label="Total clients" value={values.get("s1") ?? "—"} detail="Client relationships" icon={Users} />
        <Metric label="Active projects" value={values.get("s2") ?? "—"} detail="Upcoming and in progress" icon={FolderKanban} />
        <Metric label="Revenue this month" value={values.get("s3") ?? "—"} detail="Paid invoices · month to date" icon={Wallet} />
        <Metric label="Sent invoices" value={values.get("s4") ?? "—"} detail="Awaiting payment" icon={ReceiptText} />
      </section>

      <div className="taskly-agency-grid taskly-agency-grid--primary">
        <RecentClientsPanel clients={overview.recentClients} />
        <ActivityPanel items={overview.activity} />
      </div>

      <div className="taskly-agency-grid taskly-agency-grid--secondary">
        <MessagesPanel items={overview.messages} />
        <InvoicePanel items={overview.payments} />
        <DocumentsPanel items={overview.documents} />
      </div>

      <footer className="taskly-agency-footnote">
        <CalendarDays size={14} aria-hidden="true" />
        <span>Figures reflect the records currently in your workspace. Revenue is based on invoices marked as paid.</span>
      </footer>
    </div>
  );
}
