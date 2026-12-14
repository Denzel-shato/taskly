import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronRight } from "lucide-react";
import type { ClientProject } from "../../../clients/[clientsUid]/types/client";
import type { ProjectClientRef, ProjectPriority, ProjectStatus } from "../../../clients/[clientsUid]/types/project";
import styles from "./AgencyProjectDetail.module.css";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};
const PRIORITY_LABEL: Record<ProjectPriority, string> = {
  low: "Low priority",
  medium: "Medium priority",
  high: "High priority",
  urgent: "Urgent",
};

function formatDate(date?: Date) {
  return date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "No due date";
}

export function ProjectHeader({ project, client }: { project: ClientProject; client: ProjectClientRef }) {
  return (
    <header className={styles.header}>
      <p className={styles.breadcrumb}>
        <Link href="/dashboard/projects">Projects</Link>
        <ChevronRight size={11} aria-hidden="true" />
        Project detail
      </p>
      <div className={styles.headerRow}>
        <div className={styles.titleBlock}>
          <Link href={"/dashboard/clients/" + client.uid} className={styles.clientLink}>
            {client.name}{client.company ? " · " + client.company : ""}
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
          <h1 className={styles.title}>{project.name}</h1>
          {project.description ? <p className={styles.description}>{project.description}</p> : null}
        </div>
        <div className={styles.badges} role="group" aria-label="Project status and priority">
          <span className={styles.badge}><span className={styles.statusDot} aria-hidden="true" />{STATUS_LABEL[project.status]}</span>
          <span className={styles.badge}>{PRIORITY_LABEL[project.priority]}</span>
        </div>
      </div>
      <div className={styles.headerMeta}>
        <span className={styles.headerMetaItem}><CalendarDays size={12} aria-hidden="true" />Due {formatDate(project.dueDate)}</span>
        <span className={styles.headerMetaItem}>Created {formatDate(project.createdAt)}</span>
        <span className={styles.headerMetaItem}>Client · {client.name}</span>
      </div>
    </header>
  );
}
