"use client";

// components/clients/ClientSidebar.tsx
//
// Right-rail sidebar for the client profile page. Sticky on desktop,
// stacks below the main content on mobile (handled by the parent layout
// via flex-col/lg:flex-row — this component just renders its sections).

import { useRouter } from "next/navigation";
import { CalendarClock, FileText, Mail, Phone, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Avatar, AvatarFallback } from "./ui/Avatar";
import { Progress } from "./ui/Progress";
import { EmptyState } from "./EmptyState";
import { formatDate, getInitials } from "../lib/format";
import type { Client, ClientFile, ClientProject } from "../types/client";

interface ClientSidebarProps {
  client: Client;
  files: ClientFile[];
  projects: ClientProject[];
  onCall?: () => void;
}

function healthTone(score: number): string {
  if (score >= 70) return "text-success";
  if (score >= 40) return "text-warning";
  return "text-danger";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function ClientSidebar({
  client,
  files,
  projects,
  onCall,
}: ClientSidebarProps) {
  const router = useRouter();

  const upcomingDeadlines = [...projects]
    .filter(
      (p) => p.dueDate && p.status !== "completed" && p.status !== "cancelled"
    )
    .sort((a, b) => a.dueDate!.getTime() - b.dueDate!.getTime())
    .slice(0, 4);

  const recentFiles = [...files]
    .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
    .slice(0, 4);

  return (
    <aside className="space-y-4">
      {/* Health score */}
      {typeof client.healthScore === "number" && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Client Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span
                className={`text-2xl font-semibold ${healthTone(
                  client.healthScore
                )}`}
              >
                {client.healthScore}
              </span>
              <span className="text-xs text-muted-foreground">out of 100</span>
            </div>
            <Progress value={client.healthScore} className="h-1.5" />
          </CardContent>
        </Card>
      )}

      {/* Quick contact */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Quick Contact</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={() => router.push(`/dashboard/clients/${client.uid}/chat`)}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Message
          </Button>
          {client.phone && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5"
              onClick={onCall}
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Call
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Account manager */}
      {client.accountManager && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Account Manager</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2.5">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {getInitials(client.accountManager.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-foreground">
                {client.accountManager.name}
              </p>
              <p className="text-xs text-muted-foreground">Account Manager</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming deadlines */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Upcoming Deadlines</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingDeadlines.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">
              No upcoming deadlines.
            </p>
          ) : (
            <ul className="space-y-3">
              {upcomingDeadlines.map((project) => (
                <li key={project.uid} className="flex items-start gap-2.5">
                  <CalendarClock
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-foreground">
                      {project.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(project.dueDate)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Recent files — sourced from message attachments (see
          lib/get-client-files.ts), since there's no separate files
          collection. Each item links straight to the Firebase Storage
          download URL. */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Recent Files</CardTitle>
        </CardHeader>
        <CardContent>
          {recentFiles.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No files yet"
              description="Files shared with this client will appear here."
            />
          ) : (
            <ul className="space-y-3">
              {recentFiles.map((file) => (
                <li key={file.uid}>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2.5 rounded-md -mx-1.5 px-1.5 py-1 hover:bg-muted"
                  >
                    <FileText
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-foreground">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.sizeBytes)} ·{" "}
                        {formatDate(file.uploadedAt)}
                      </p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Tags */}
      {client.tags && client.tags.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Tags</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {client.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                {tag}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
