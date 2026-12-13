"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  FolderKanban,
  MessageSquare,
  ReceiptText,
  Wallet,
  Users,
  History,
  Inbox,
  BriefcaseBusiness,
  Mail,
  Phone,
  Globe2,
} from "lucide-react";
import type { DashboardOverview, ProjectListItemForCard } from "./lib/get-dashboard-overview";
import type { Profile } from "./page";
import type { ActivityItem, ActivityType, DocumentItem } from "./types/dashboard";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function statusLabel(status: ProjectListItemForCard["status"]) {
  switch (status) {
    case "in_progress": return "In progress";
    case "upcoming": return "Upcoming";
    case "completed": return "Completed";
    case "cancelled": return "Cancelled";
    case "archived": return "Archived";
  }
}

const activityIcons: Record<ActivityType, typeof ReceiptText> = {
  invoice_sent: ReceiptText,
  client_registered: Users,
  message_received: MessageSquare,
  project_approved: FolderKanban,
  payment_received: Wallet,
};

function ActivityPanel({ items }: { items: ActivityItem[] }) {
  return (
    <section className="taskly-client-panel" aria-labelledby="client-activity-title">
      <div className="taskly-client-panel__header">
        <div><p className="taskly-eyebrow">The latest</p><h2 id="client-activity-title">Recent activity</h2></div>
      </div>
      {visibleItems.length ? (
        <ol className="taskly-client-activity">
          {items.slice(0, 6).map(item => {
            const Icon = activityIcons[item.type];
            return (
              <li key={item.id}>
                <span className="taskly-client-activity__icon"><Icon size={16} strokeWidth={1.7} aria-hidden="true" /></span>
                <div className="taskly-client-activity__copy">
                  <strong>{item.title}</strong>
                  <p>{item.description || "Workspace update"}</p>
                </div>
                <time>{item.time}</time>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="taskly-client-empty"><History size={19} aria-hidden="true" /><strong>No activity yet</strong><p>Updates shared by your agency will appear here.</p></div>
      )}
    </section>
  );
}

function ProjectsPanel({ projects }: { projects: ProjectListItemForCard[] }) {
  return (
    <section className="taskly-client-panel" aria-labelledby="client-projects-title">
      <div className="taskly-client-panel__header">
        <div><p className="taskly-eyebrow">Your work</p><h2 id="client-projects-title">Projects</h2></div>
        <Link href="/dashboard/projects" className="taskly-client-text-link">All projects <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      {projects.length ? (
        <ul className="taskly-client-project-list">
          {projects.slice(0, 4).map(project => (
            <li key={project.uid}>
              <Link href={"/dashboard/projects/" + project.uid} className="taskly-client-project">
                <span className="taskly-client-project__top">
                  <strong>{project.name}</strong>
                  <span className={"taskly-client-status is-" + project.status}>{statusLabel(project.status)}</span>
                </span>
                <span className="taskly-client-progress">
                  <span className="taskly-client-progress__track" role="progressbar" aria-label={project.name + " progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0, Math.min(100, project.progress))}><span style={{ width: Math.max(0, Math.min(100, project.progress)) + "%" }} /></span>
                  <span className="taskly-client-progress__value">{Math.max(0, Math.min(100, project.progress))}%</span>
                </span>
                <span className="taskly-client-project__meta">
                  {project.dueDate ? "Due " + formatDate(project.dueDate) : "No due date"}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="taskly-client-empty taskly-client-empty--compact"><FolderKanban size={19} aria-hidden="true" /><strong>No projects yet</strong><p>Projects your agency shares with you will appear here.</p></div>
      )}
    </section>
  );
}

function DeadlinesPanel({ items, projects }: { items: NonNullable<DashboardOverview["upcomingDeadlines"]>; projects: ProjectListItemForCard[] }) {
  const resolvedProjectIds = new Set(projects.filter(project => project.status === "completed" || project.status === "cancelled" || project.status === "archived").map(project => project.uid));
  const visibleItems = items.filter(item => !resolvedProjectIds.has(item.id));
  return (
    <section className="taskly-client-panel" aria-labelledby="client-deadlines-title">
      <div className="taskly-client-panel__header">
        <div><p className="taskly-eyebrow">Coming up</p><h2 id="client-deadlines-title">Project deadlines</h2></div>
      </div>
      {items.length ? (
        <ul className="taskly-client-simple-list">
          {visibleItems.slice(0, 4).map(item => (
            <li key={item.id}>
              <span className={"taskly-client-date-mark" + (item.isOverdue ? " is-overdue" : "")}><CalendarDays size={16} aria-hidden="true" /></span>
              <Link href={item.href} className="taskly-client-simple-copy"><strong>{item.title}</strong><small>{item.isOverdue ? "Past due" : "Due " + formatDate(item.date)}</small></Link>
              <time>{formatDate(item.date)}</time>
            </li>
          ))}
        </ul>
      ) : (
        <div className="taskly-client-empty taskly-client-empty--compact"><CalendarDays size={19} aria-hidden="true" /><strong>No upcoming deadlines</strong><p>There are no project due dates to show right now.</p></div>
      )}
    </section>
  );
}

function FilesPanel({ items }: { items: DocumentItem[] }) {
  return (
    <section className="taskly-client-panel" aria-labelledby="client-files-title">
      <div className="taskly-client-panel__header">
        <div><p className="taskly-eyebrow">Shared workspace</p><h2 id="client-files-title">Recent files</h2></div>
      </div>
      {items.length ? (
        <ul className="taskly-client-simple-list">
          {items.slice(0, 4).map(item => (
            <li key={item.id}>
              <span className="taskly-client-file-icon"><FileText size={16} aria-hidden="true" /></span>
              <span className="taskly-client-simple-copy"><strong>{item.name}</strong><small>{item.size} · {item.updatedAt}</small></span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="taskly-client-empty taskly-client-empty--compact"><FileText size={19} aria-hidden="true" /><strong>No shared files yet</strong><p>Files shared with you will appear here.</p></div>
      )}
    </section>
  );
}

function MessagePanel({ items }: { items: DashboardOverview["messages"] }) {
  const latest = items[0];
  return (
    <section className="taskly-client-panel" aria-labelledby="client-message-title">
      <div className="taskly-client-panel__header">
        <div><p className="taskly-eyebrow">Stay in touch</p><h2 id="client-message-title">Latest conversation</h2></div>
        <Link href="/dashboard/messages" className="taskly-client-text-link">Messages <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      {latest ? (
        <Link href="/dashboard/messages" className="taskly-client-message">
          <span className="taskly-client-avatar" aria-hidden="true">{latest.initials}</span>
          <span className="taskly-client-simple-copy"><strong>{latest.sender}</strong><small>{latest.preview || "Open your conversation"}</small></span>
          <time>{latest.time}</time>
        </Link>
      ) : (
        <div className="taskly-client-empty taskly-client-empty--compact"><Inbox size={19} aria-hidden="true" /><strong>No messages yet</strong><p>Your conversation with the agency will appear here.</p><Link href="/dashboard/messages" className="taskly-client-inline-link">Open messages</Link></div>
      )}
    </section>
  );
}

function AgencyPanel({ agency }: { agency: NonNullable<DashboardOverview["agencyContact"]> }) {
  const initials = agency.name.split(/\s+/).map(part => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  return (
    <section className="taskly-client-panel" aria-labelledby="client-agency-title">
      <div className="taskly-client-panel__header">
        <div><p className="taskly-eyebrow">Your point of contact</p><h2 id="client-agency-title">Your agency</h2></div>
      </div>
      <div className="taskly-client-agency">
        <div className="taskly-client-agency__identity">
          {agency.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={agency.logoUrl} alt="" />
          ) : <span aria-hidden="true">{initials || "A"}</span>}
          <strong>{agency.name}</strong>
        </div>
        <ul>
          {agency.email ? <li><Mail size={14} aria-hidden="true" /><a href={"mailto:" + agency.email}>{agency.email}</a></li> : null}
          {agency.phone ? <li><Phone size={14} aria-hidden="true" /><a href={"tel:" + agency.phone}>{agency.phone}</a></li> : null}
          {agency.website ? <li><Globe2 size={14} aria-hidden="true" /><a href={agency.website} target="_blank" rel="noopener noreferrer">{agency.website}</a></li> : null}
          {!agency.email && !agency.phone && !agency.website ? <li className="taskly-client-agency__fallback">Use Messages to contact your agency.</li> : null}
        </ul>
      </div>
    </section>
  );
}

function LoadingDashboard() {
  return (
    <div className="taskly-client-dashboard" aria-label="Loading client workspace">
      <div className="taskly-client-skeleton taskly-client-skeleton--heading" />
      <div className="taskly-client-summary">
        {[1, 2, 3].map(item => <div key={item} className="taskly-client-skeleton taskly-client-skeleton--metric" />)}
      </div>
      <div className="taskly-client-grid taskly-client-grid--primary">
        <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
        <div className="taskly-client-skeleton taskly-client-skeleton--panel" />
      </div>
    </div>
  );
}

export default function ClientDashboardView({ profile, overview, loading }: {
  profile: Profile | null; overview: DashboardOverview | null; loading: boolean;
}) {
  if (loading || !profile) return <LoadingDashboard />;
  if (!overview) {
    return (
      <div className="taskly-client-dashboard">
        <section className="taskly-client-panel taskly-client-panel--message">
          <p className="taskly-eyebrow">Workspace</p>
          <h1>We couldn’t load your overview.</h1>
          <p>Refresh the page to try again. Your project and message records have not been changed.</p>
        </section>
      </div>
    );
  }

  const projects = overview.myProjects ?? [];
  const activeCount = projects.filter(project => project.status === "upcoming" || project.status === "in_progress").length;
  const completedCount = projects.filter(project => project.status === "completed").length;
  const firstName = profile.fullName.trim().split(/\s+/)[0] || "there";
  const agency = overview.agencyContact;

  return (
    <div className="taskly-client-dashboard">
      <header className="taskly-client-heading">
        <div>
          <p className="taskly-eyebrow">Your workspace · Overview</p>
          <h1>{greeting()}, {firstName}.</h1>
          <p>A clear view of your projects, upcoming milestones and conversations.</p>
        </div>
        {agency ? (
          <div className="taskly-client-heading__context"><BriefcaseBusiness size={16} aria-hidden="true" /><span>{agency.name}</span></div>
        ) : (
          <div className="taskly-client-heading__context is-unlinked"><Users size={16} aria-hidden="true" /><span>Not connected to an agency</span></div>
        )}
      </header>

      <section className="taskly-client-summary" aria-label="Your project summary">
        <article className="taskly-client-stat"><span>Projects</span><strong>{projects.length}</strong><small>Shared with you</small></article>
        <article className="taskly-client-stat"><span>Active projects</span><strong>{activeCount}</strong><small>Upcoming and in progress</small></article>
        <article className="taskly-client-stat"><span>Completed</span><strong>{completedCount}</strong><small>Finished projects</small></article>
      </section>

      <div className="taskly-client-grid taskly-client-grid--primary">
        <ActivityPanel items={overview.activity} />
        <ProjectsPanel projects={projects} />
      </div>

      <div className="taskly-client-grid taskly-client-grid--secondary">
        <DeadlinesPanel items={overview.upcomingDeadlines ?? []} projects={projects} />
        <MessagePanel items={overview.messages} />
        <FilesPanel items={overview.documents} />
        {agency ? <AgencyPanel agency={agency} /> : null}
      </div>

      <footer className="taskly-client-footnote">
        <CheckCircle2 size={14} aria-hidden="true" />
        <span>Your workspace reflects the latest project and conversation records shared with you.</span>
      </footer>
    </div>
  );
}
