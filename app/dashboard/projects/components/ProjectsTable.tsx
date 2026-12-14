"use client";

// app/dashboard/projects/components/ProjectsTable.tsx

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpDown, FolderKanban, Search } from "lucide-react";
import { Badge } from "../../clients/[clientsUid]/components/ui/Badge";
import { Input } from "../../clients/[clientsUid]/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../clients/[clientsUid]/components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../clients/[clientsUid]/components/ui/Table";
import {
  Avatar,
  AvatarFallback,
} from "../../clients/[clientsUid]/components/ui/Avatar";
import { Progress } from "../../clients/[clientsUid]/components/ui/Progress";
import { EmptyState } from "../../clients/[clientsUid]/components/EmptyState";
import { formatDate, getInitials } from "../../clients/[clientsUid]/lib/format";
import type {
  ProjectListItem,
  ProjectStatus,
  ProjectPriority,
} from "../../clients/[clientsUid]/types/project";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};

const STATUS_VARIANT: Record<
  ProjectStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  upcoming: "outline",
  in_progress: "secondary",
  completed: "secondary",
  cancelled: "destructive",
  archived: "outline",
};

const PRIORITY_LABEL: Record<ProjectPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const PRIORITY_VARIANT: Record<
  ProjectPriority,
  "default" | "secondary" | "outline" | "destructive"
> = {
  low: "outline",
  medium: "secondary",
  high: "secondary",
  urgent: "destructive",
};

type SortKey = "name" | "client" | "dueDate" | "progress";

interface ProjectsTableProps {
  projects: ProjectListItem[];
}

function SortableHead({ label, sortKeyValue, activeSortKey, sortAsc, onToggle }: {
  label: string;
  sortKeyValue: SortKey;
  activeSortKey: SortKey;
  sortAsc: boolean;
  onToggle: (key: SortKey) => void;
}) {
  return (
    <TableHead aria-sort={activeSortKey === sortKeyValue ? (sortAsc ? "ascending" : "descending") : "none"}>
      <button
        type="button"
        aria-label={"Sort by " + label}
        onClick={() => onToggle(sortKeyValue)}
        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
      >
        {label}
        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
      </button>
    </TableHead>
  );
}

export function ProjectsTable({ projects }: ProjectsTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">(
    "all"
  );
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | "all">(
    "all"
  );
  const [sortKey, setSortKey] = useState<SortKey>("dueDate");
  const [sortAsc, setSortAsc] = useState(true);

  const visibleProjects = useMemo(() => {
    const filtered = projects
      .filter((p) => {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.clientName.toLowerCase().includes(q)
        );
      })
      .filter((p) => statusFilter === "all" || p.status === statusFilter)
      .filter((p) => priorityFilter === "all" || p.priority === priorityFilter);

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "client":
          cmp = a.clientName.localeCompare(b.clientName);
          break;
        case "progress":
          cmp = a.progress - b.progress;
          break;
        case "dueDate":
          cmp =
            (a.dueDate?.getTime() ?? Infinity) -
            (b.dueDate?.getTime() ?? Infinity);
          break;
      }
      return sortAsc ? cmp : -cmp;
    });

    return sorted;
  }, [projects, search, statusFilter, priorityFilter, sortKey, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((asc) => !asc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }



  return (
    <div className="taskly-agency-project-table space-y-4">
      <div className="taskly-agency-project-controls flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="taskly-agency-project-search relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search projects or clients"
            placeholder="Search projects or clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as ProjectStatus | "all")}
          >
            <SelectTrigger aria-label="Filter projects by status" className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {Object.entries(STATUS_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={priorityFilter}
            onValueChange={(v) =>
              setPriorityFilter(v as ProjectPriority | "all")
            }
          >
            <SelectTrigger aria-label="Filter projects by priority" className="w-[130px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {Object.entries(PRIORITY_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Projects created for any client will show up here."
        />
      ) : visibleProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching projects"
          description="Try adjusting your search or filters."
        />
      ) : (
        <>
        <div className="taskly-agency-project-table-wrap hidden overflow-hidden rounded-lg border border-border md:block">
          <Table className="taskly-agency-project-table-grid">
            <TableHeader>
              <TableRow>
                <SortableHead label="Project" sortKeyValue="name" activeSortKey={sortKey} sortAsc={sortAsc} onToggle={toggleSort} />
                <SortableHead label="Client" sortKeyValue="client" activeSortKey={sortKey} sortAsc={sortAsc} onToggle={toggleSort} />
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <SortableHead label="Progress" sortKeyValue="progress" activeSortKey={sortKey} sortAsc={sortAsc} onToggle={toggleSort} />
                <SortableHead label="Due Date" sortKeyValue="dueDate" activeSortKey={sortKey} sortAsc={sortAsc} onToggle={toggleSort} />
                <TableHead>Team</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleProjects.map((project) => (
                <TableRow
                  key={project.uid}
                  className="cursor-pointer"
                  onClick={() =>
                    router.push(`/dashboard/projects/${project.uid}`)
                  }
                >
                  <TableCell className="font-medium text-foreground">
                    {project.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {project.clientName}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[project.status]}>
                      {STATUS_LABEL[project.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={PRIORITY_VARIANT[project.priority]}>
                      {PRIORITY_LABEL[project.priority]}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-32">
                    <div className="flex items-center gap-2">
                      <Progress
                        value={project.progress}
                        aria-label={`${project.name} progress`}
                        aria-valuetext={`${project.progress}% complete`}
                        className="h-1.5 flex-1"
                      />
                      <span className="text-xs text-muted-foreground">
                        {project.progress}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(project.dueDate)}
                  </TableCell>
                  <TableCell>
                    <div className="flex -space-x-2">
                      {project.assignedTeam.slice(0, 3).map((member) => (
                        <Avatar
                          key={member.uid}
                          className="h-6 w-6 border-2 border-card"
                        >
                          <AvatarFallback className="text-[10px]">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                      {project.assignedTeam.length > 3 && (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] text-muted-foreground">
                          +{project.assignedTeam.length - 3}
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="taskly-agency-project-cards md:hidden">
          {visibleProjects.map(project => (
            <Link href={"/dashboard/projects/" + project.uid} key={project.uid} className="taskly-agency-project-card">
              <div className="taskly-agency-project-card__heading">
                <div><strong>{project.name}</strong><span>{project.clientName}</span></div>
                <span className="taskly-agency-project-card__arrow" aria-hidden="true">↗</span>
              </div>
              <div className="taskly-agency-project-card__tags">
                <Badge variant={STATUS_VARIANT[project.status]}>{STATUS_LABEL[project.status]}</Badge>
                <Badge variant={PRIORITY_VARIANT[project.priority]}>{PRIORITY_LABEL[project.priority]} priority</Badge>
              </div>
              <div className="taskly-agency-project-card__progress">
                <div><span>Progress</span><strong>{project.progress}%</strong></div>
                <Progress
                  value={project.progress}
                  aria-label={`${project.name} progress`}
                  aria-valuetext={`${project.progress}% complete`}
                  className="h-1.5 flex-1"
                />
              </div>
              <div className="taskly-agency-project-card__due">Due {formatDate(project.dueDate)}</div>
            </Link>
          ))}
        </div>
        </>
      )}
    </div>
  );
}
