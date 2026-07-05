// components/clients/tabs/ClientProjectsTable.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderKanban, MoreHorizontal, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "./ui/Avatar";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/DropDownMenu";
import { Input } from "./ui/Input";
import { Progress } from "./ui/Progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/Table";
import { EmptyState } from "./EmptyState";
import { formatDate, getInitials } from "../lib/format";
import type {
  ClientProject,
  ProjectPriority,
  ProjectStatus,
} from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};

const PRIORITY_LABEL: Record<ProjectPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

type SortKey = "newest" | "oldest" | "deadline" | "progress";

interface ClientProjectsTableProps {
  projects: ClientProject[];
  permissions: ClientPagePermissions;
}

export function ClientProjectsTable({
  projects,
  permissions,
}: ClientProjectsTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">(
    "all"
  );
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | "all">(
    "all"
  );
  const [archivedFilter, setArchivedFilter] = useState<
    "all" | "archived" | "not_archived"
  >("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");

  const visibleProjects = useMemo(() => {
    let result = projects.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );

    if (statusFilter !== "all")
      result = result.filter((p) => p.status === statusFilter);
    if (priorityFilter !== "all")
      result = result.filter((p) => p.priority === priorityFilter);
    if (archivedFilter === "archived")
      result = result.filter((p) => p.archived);
    if (archivedFilter === "not_archived")
      result = result.filter((p) => !p.archived);

    result = [...result].sort((a, b) => {
      switch (sortKey) {
        case "newest":
          return b.createdAt.getTime() - a.createdAt.getTime();
        case "oldest":
          return a.createdAt.getTime() - b.createdAt.getTime();
        case "deadline":
          return (
            (a.dueDate?.getTime() ?? Infinity) -
            (b.dueDate?.getTime() ?? Infinity)
          );
        case "progress":
          return b.progress - a.progress;
        default:
          return 0;
      }
    });

    return result;
  }, [projects, search, statusFilter, priorityFilter, archivedFilter, sortKey]);

  if (projects.length === 0) {
    return (
      <div className="pt-4">
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Projects created for this client will appear here."
          actionLabel={
            permissions.canCreateProject ? "Create Project" : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search projects..."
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
            <SelectTrigger className="w-[140px]">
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
            <SelectTrigger className="w-[130px]">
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

          <Select
            value={archivedFilter}
            onValueChange={(v) => setArchivedFilter(v as typeof archivedFilter)}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Archived" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All projects</SelectItem>
              <SelectItem value="not_archived">Not archived</SelectItem>
              <SelectItem value="archived">Archived only</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortKey}
            onValueChange={(v) => setSortKey(v as SortKey)}
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="deadline">Deadline</SelectItem>
              <SelectItem value="progress">Progress</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {visibleProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching projects"
          description="Try adjusting your search or filters."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Assigned Team</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="w-10" />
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
                  <TableCell>
                    <Badge variant="secondary">
                      {STATUS_LABEL[project.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={project.progress}
                        className="h-1.5 w-20"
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
                      {project.assignedTeam.map((member) => (
                        <Avatar
                          key={member.uid}
                          className="h-6 w-6 border-2 border-background"
                        >
                          <AvatarFallback className="text-[10px]">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {PRIORITY_LABEL[project.priority]}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Project actions"
                        >
                          <MoreHorizontal
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            router.push(`/dashboard/projects/${project.uid}`)
                          }
                        >
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Archive</DropdownMenuItem>
                        <DropdownMenuItem className="text-danger focus:text-danger">
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
