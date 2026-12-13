"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Users,
  Settings,
} from "lucide-react";
import { AppShell, type TasklyNavGroup, type TasklyNavItem } from "../shell/AppShell";
import { Button, DataTable, Dialog, Divider, MoneyValue, SectionHeading, StatusTag, TextField } from "../primitives";

const navGroups: TasklyNavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: <LayoutDashboard size={17} /> },
      { label: "Clients", href: "/dashboard/clients", icon: <Users size={17} /> },
      { label: "Projects", href: "/dashboard/projects", icon: <FolderKanban size={17} /> },
      { label: "Invoices", href: "/dashboard/invoices", icon: <Receipt size={17} /> },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Messages", href: "/dashboard/messages", icon: <MessageSquare size={17} /> },
      { label: "Documents", href: "/dashboard/documents", icon: <FileText size={17} /> },
      { label: "Calendar", href: "/dashboard/calendar", icon: <CalendarDays size={17} /> },
      { label: "Settings", href: "/dashboard/settings", icon: <Settings size={17} /> },
    ],
  },
];

const mobileItems: TasklyNavItem[] = [
  { label: "Overview", shortLabel: "Home", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
  { label: "Clients", href: "/dashboard/clients", icon: <Users size={18} /> },
  { label: "Projects", href: "/dashboard/projects", icon: <FolderKanban size={18} /> },
  { label: "Invoices", href: "/dashboard/invoices", icon: <Receipt size={18} /> },
];

interface InvoiceRow {
  id: string;
  invoice: string;
  issued: string;
  amount: number;
  status: "draft" | "sent" | "paid" | "overdue";
}

const invoiceRows: InvoiceRow[] = [
  { id: "inv-1004", invoice: "INV-1004", issued: "25 Nov 2026", amount: 2430.5, status: "overdue" },
  { id: "inv-1005", invoice: "INV-1005", issued: "7 Dec 2026", amount: 1800, status: "sent" },
  { id: "inv-1002", invoice: "INV-1002", issued: "22 Oct 2026", amount: 3200, status: "paid" },
];

export function DesignSystemGallery() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <AppShell
      title="Design system"
      breadcrumb={["Workspace", "Foundations"]}
      activeHref="/dashboard/clients"
      navGroups={navGroups}
      mobileItems={mobileItems}
      sectionTabs={[
        { label: "Controls", href: "#primitives-heading" },
        { label: "Account", href: "#overview" },
        { label: "Invoice", href: "#invoice-heading" },
        { label: "Tables", href: "#table-heading", count: 3 },
      ]}
      activeSectionHref="#overview"
      workspaceName="Field & Margin Studio"
      user={{ name: "Tariro Moyo", email: "accounts@fieldmargin.example", initials: "TM" }}
      actions={
        <Link className="taskly-button taskly-button--primary taskly-button--compact" href="/dashboard/clients">
          View clients
        </Link>
      }
    >
      <div className="taskly-gallery">
        <SectionHeading
          as="h2"
          eyebrow="Phase 3 · Component foundations"
          title="A quieter, clearer workspace."
          description="A reusable visual language built from the approved Taskly plates: restrained rules, precise type, clear status language and useful density."
        />

        <section className="taskly-gallery-section" aria-labelledby="primitives-heading">
          <div className="taskly-gallery-section__heading">
            <h2 id="primitives-heading">Primitives</h2>
            <p>Core controls and status language.</p>
          </div>
          <div className="taskly-gallery-grid taskly-gallery-grid--two">
            <div className="taskly-surface taskly-gallery-card">
              <p className="taskly-eyebrow">Actions</p>
              <div className="taskly-example-row">
                <Button>Primary action</Button>
                <Button variant="secondary">Secondary</Button>
              </div>
              <div className="taskly-example-row">
                <Button variant="quiet">Quiet action</Button>
                <Button variant="danger">Destructive</Button>
              </div>
              <div className="taskly-example-row">
                <Button size="compact" variant="secondary">Compact</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>

            <div className="taskly-surface taskly-gallery-card">
              <p className="taskly-eyebrow">Form controls</p>
              <TextField
                label="Client email"
                type="email"
                defaultValue="rudo@harbourline.example"
                hint="Used for client invitations and billing details."
              />
              <TextField
                label="Invoice reference"
                defaultValue="INV-1004"
                error="This reference is already in use."
              />
            </div>

            <div className="taskly-surface taskly-gallery-card taskly-gallery-card--wide">
              <p className="taskly-eyebrow">Statuses</p>
              <div className="taskly-example-row taskly-example-row--wrap">
                <StatusTag status="draft" />
                <StatusTag status="sent" />
                <StatusTag status="paid" />
                <StatusTag status="overdue" />
                <StatusTag status="active" />
                <StatusTag status="pending" />
                <StatusTag status="in_progress" />
                <StatusTag status="completed" />
              </div>
              <p className="taskly-helper">Every state remains understandable in words, not colour alone.</p>
            </div>
          </div>
        </section>

        <section id="overview" className="taskly-gallery-section" aria-labelledby="ledger-heading">
          <div className="taskly-gallery-section__heading">
            <h2 id="ledger-heading">Client account</h2>
            <p>One financial record, with the important numbers first.</p>
          </div>
          <div className="taskly-surface taskly-ledger">
            <div className="taskly-ledger__header">
              <div>
                <p className="taskly-eyebrow">Account ledger</p>
                <h3>Harbourline Foods</h3>
              </div>
              <StatusTag status="active" />
            </div>
            <div className="taskly-ledger__figures">
              <div>
                <span>Billed</span>
                <strong><MoneyValue amount={10180.5} /></strong>
              </div>
              <div>
                <span>Paid</span>
                <strong><MoneyValue amount={5950} /></strong>
              </div>
              <div>
                <span>Outstanding</span>
                <strong><MoneyValue amount={4230.5} /></strong>
              </div>
            </div>
            <div
              className="taskly-ledger__bar"
              role="img"
              aria-label="Paid: $5,950.00. Sent: $1,800.00. Overdue: $2,430.50."
            >
              <span className="taskly-ledger__segment taskly-ledger__segment--paid" style={{ width: "58.45%" }} />
              <span className="taskly-ledger__segment taskly-ledger__segment--sent" style={{ width: "17.68%" }} />
              <span className="taskly-ledger__segment taskly-ledger__segment--overdue" style={{ width: "23.87%" }} />
            </div>
            <div className="taskly-ledger__legend">
              <span><i className="is-paid" />Paid <MoneyValue amount={5950} /></span>
              <span><i className="is-sent" />Sent <MoneyValue amount={1800} /></span>
              <span><i className="is-overdue" />Overdue <MoneyValue amount={2430.5} /></span>
            </div>
            <Divider />
            <div className="taskly-ledger__alert">
              <StatusTag status="overdue" />
              <span>INV-1004 · Payment was due 9 Dec 2026</span>
              <strong><MoneyValue amount={2430.5} /></strong>
            </div>
          </div>
        </section>

        <section className="taskly-gallery-section" aria-labelledby="invoice-heading">
          <div className="taskly-gallery-section__heading">
            <h2 id="invoice-heading">Invoice document</h2>
            <p>Document-first hierarchy with a clear billing summary.</p>
          </div>
          <div className="taskly-invoice-preview">
            <div className="taskly-invoice-preview__top">
              <div>
                <p className="taskly-eyebrow">Field & Margin Studio</p>
                <h3 className="taskly-display">Invoice</h3>
              </div>
              <div className="taskly-invoice-preview__number">
                <span>Invoice number</span>
                <strong className="taskly-mono">INV-1004</strong>
              </div>
            </div>
            <div className="taskly-invoice-preview__meta">
              <div><span>Bill to</span><strong>Harbourline Foods</strong></div>
              <div><span>Issued</span><strong>25 Nov 2026</strong></div>
              <div><span>Due</span><strong>9 Dec 2026</strong></div>
            </div>
            <div className="taskly-invoice-preview__line">
              <span>Packaging design, second round</span>
              <span>1 × <MoneyValue amount={1600} /></span>
            </div>
            <div className="taskly-invoice-preview__line">
              <span>Printed proofs</span>
              <span>3 × <MoneyValue amount={145.5} /></span>
            </div>
            <div className="taskly-invoice-preview__line">
              <span>Art direction, per hour</span>
              <span>4 × <MoneyValue amount={98.5} /></span>
            </div>
            <div className="taskly-invoice-preview__total">
              <span>Total due, USD</span>
              <strong><MoneyValue amount={2430.5} /></strong>
            </div>
          </div>
        </section>

        <section className="taskly-gallery-section" aria-labelledby="table-heading">
          <div className="taskly-gallery-section__heading">
            <h2 id="table-heading">Tables and dialogs</h2>
            <p>Thin row rules, aligned figures and accessible overlays.</p>
          </div>
          <div className="taskly-surface taskly-gallery-card">
            <DataTable<InvoiceRow>
              caption="Recent invoices"
              columns={[
                { key: "invoice", header: "Invoice", cell: (row) => <span className="taskly-mono">{row.invoice}</span> },
                { key: "issued", header: "Issued", cell: (row) => row.issued },
                { key: "amount", header: "Amount", align: "right", cell: (row) => <MoneyValue amount={row.amount} /> },
                { key: "status", header: "Status", cell: (row) => <StatusTag status={row.status} /> },
              ]}
              rows={invoiceRows}
            />
            <div className="taskly-example-row taskly-example-row--end">
              <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                Open dialog example
              </Button>
            </div>
          </div>
        </section>

        <section className="taskly-gallery-section" aria-labelledby="tokens-heading">
          <div className="taskly-gallery-section__heading">
            <h2 id="tokens-heading">Design tokens</h2>
            <p>Theme-aware colour, type and spacing foundations.</p>
          </div>
          <div className="taskly-token-grid">
            {[
              ["Paper", "var(--taskly-paper)"],
              ["Surface", "var(--taskly-plate)"],
              ["Ink", "var(--taskly-ink)"],
              ["Secondary", "var(--taskly-secondary)"],
              ["Rule", "var(--taskly-rule)"],
              ["Accent", "var(--taskly-accent)"],
              ["Alert", "var(--taskly-alert)"],
            ].map(([label, color]) => (
              <div className="taskly-token" key={label}>
                <span className="taskly-token__swatch" style={{ background: color }} />
                <strong>{label}</strong>
                <small>{color}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="taskly-gallery-section" aria-labelledby="type-heading">
          <div className="taskly-gallery-section__heading">
            <h2 id="type-heading">Typography</h2>
            <p>Three roles, each with a clear job.</p>
          </div>
          <div className="taskly-surface taskly-gallery-card taskly-type-samples">
            <p className="taskly-type-samples__sans">Schibsted Grotesk · Workspace interface</p>
            <p className="taskly-type-samples__serif">Newsreader · Document and editorial headings</p>
            <p className="taskly-type-samples__mono">IBM Plex Mono · INV-1004 · $2,430.50</p>
          </div>
        </section>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Create a client"
        description="This is a component preview; no client record will be created."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => setDialogOpen(false)}>Close preview</Button>
          </>
        }
      >
        <p className="taskly-dialog__copy">
          Dialog spacing, focus handling and dismissal are provided by the shared primitive.
        </p>
      </Dialog>
    </AppShell>
  );
}
