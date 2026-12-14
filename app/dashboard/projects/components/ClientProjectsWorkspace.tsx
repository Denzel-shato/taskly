"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, CheckCircle2, FolderKanban, Search } from "lucide-react";
import type { ProjectListItem, ProjectStatus } from "../../clients/[clientsUid]/types/project";

type StatusFilter = ProjectStatus | "all";
type SortMode = "dueDate" | "name" | "progress";

const statuses: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "upcoming", label: "Upcoming" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "archived", label: "Archived" },
];

function statusLabel(status: ProjectStatus) {
  return status.replace("_", " ").replace(/^\w/, letter => letter.toUpperCase());
}

function dateLabel(date?: Date) {
  return date ? date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "No due date";
}

function isOverdue(project: ProjectListItem) {
  return Boolean(project.dueDate && project.dueDate.getTime() < Date.now() &&
    project.status !== "completed" && project.status !== "cancelled" && project.status !== "archived");
}

function ProjectProgress({ project }: { project: ProjectListItem }) {
  const progress = Math.max(0, Math.min(100, project.progress));
  return (
    <span className="taskly-client-project-progress">
      <span className="taskly-client-project-progress__track" role="progressbar" aria-label={project.name + " progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: progress + "%" }} /></span>
      <span>{progress}%</span>
    </span>
  );
}

export function ClientProjectsWorkspace({ projects }: { projects: ProjectListItem[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortMode>("dueDate");

  const active = projects.filter(project => project.status === "upcoming" || project.status === "in_progress").length;
  const completed = projects.filter(project => project.status === "completed").length;

  const visible = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return projects
      .filter(project => !query || project.name.toLocaleLowerCase().includes(query))
      .filter(project => status === "all" || project.status === status)
      .slice()
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "progress") return b.progress - a.progress;
        return (a.dueDate?.getTime() ?? Number.POSITIVE_INFINITY) -
          (b.dueDate?.getTime() ?? Number.POSITIVE_INFINITY);
      });
  }, [projects, search, status, sort]);

  return (
    <div className="taskly-client-projects-page">
      <header className="taskly-client-page-heading">
        <div>
          <p className="taskly-eyebrow">Your work · Projects</p>
          <h1>Projects</h1>
          <p>Follow the work your agency is progressing with you.</p>
        </div>
      </header>

      <section className="taskly-client-project-summary" aria-label="Project summary">
        <article><span>Total projects</span><strong>{projects.length}</strong><small>Shared with you</small></article>
        <article><span>Active projects</span><strong>{active}</strong><small>Upcoming and in progress</small></article>
        <article><span>Completed</span><strong>{completed}</strong><small>Finished projects</small></article>
      </section>

      <section className="taskly-client-project-browser" aria-labelledby="client-project-list-title">
        <div className="taskly-client-project-browser__header">
          <div><p className="taskly-eyebrow">Your workspace</p><h2 id="client-project-list-title">All projects <span>{visible.length}</span></h2></div>
          <div className="taskly-client-project-controls">
            <label className="taskly-client-project-search">
              <Search size={15} aria-hidden="true" />
              <span className="taskly-sr-only">Search your projects</span>
              <input aria-label="Search your projects" placeholder="Search projects" value={search} onChange={event => setSearch(event.target.value)} />
            </label>
            <label className="taskly-client-project-select">
              <span className="taskly-sr-only">Filter projects by status</span>
              <select aria-label="Filter projects by status" value={status} onChange={event => setStatus(event.target.value as StatusFilter)}>
                {statuses.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label className="taskly-client-project-select">
              <span className="taskly-sr-only">Sort projects</span>
              <select aria-label="Sort projects" value={sort} onChange={event => setSort(event.target.value as SortMode)}>
                <option value="dueDate">Due date</option>
                <option value="name">Name</option>
                <option value="progress">Progress</option>
              </select>
            </label>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="taskly-client-project-empty">
            <FolderKanban size={20} aria-hidden="true" />
            <strong>No projects yet</strong>
            <p>Projects your agency shares with you will appear here.</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="taskly-client-project-empty">
            <Search size={20} aria-hidden="true" />
            <strong>No matching projects</strong>
            <p>Try another project name or status.</p>
          </div>
        ) : (
          <div className="taskly-client-project-rows">
            <div className="taskly-client-project-row taskly-client-project-row--head" aria-hidden="true">
              <span>Project</span><span>Status</span><span>Progress</span><span>Due date</span>
            </div>
            {visible.map(project => (
              <Link href={"/dashboard/projects/" + project.uid} className="taskly-client-project-row" key={project.uid}>
                <span className="taskly-client-project-row__name"><strong>{project.name}</strong></span>
                <span className={"taskly-client-project-row__status is-" + project.status}>{statusLabel(project.status)}</span>
                <ProjectProgress project={project} />
                <span className={"taskly-client-project-row__due" + (isOverdue(project) ? " is-overdue" : "")}>
                  <CalendarDays size={14} aria-hidden="true" />{dateLabel(project.dueDate)}
                </span>
                <ArrowUpRight className="taskly-client-project-row__arrow" size={15} aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer className="taskly-client-footnote">
        <CheckCircle2 size={14} aria-hidden="true" />
        <span>Project progress and dates reflect the latest information shared by your agency.</span>
      </footer>
    </div>
  );
}
