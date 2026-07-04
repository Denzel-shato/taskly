// components/clients/ClientHeader.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  MessageSquarePlus,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/Avatar";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/DropDownMenu";
import { EditClientDialog } from "./EditClientDialog";
import { formatDate, formatRelativeTime, getInitials } from "../lib/format";
import type { Client, ClientStatus } from "../types/clients";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";

const STATUS_LABEL: Record<ClientStatus, string> = {
  active: "Active",
  pending: "Pending",
};

// Maps to existing semantic tokens only — no ad hoc colors.
const STATUS_VARIANT: Record<ClientStatus, "default" | "secondary"> = {
  active: "default",
  pending: "secondary",
};

interface ClientHeaderProps {
  client: Client;
  permissions: ClientPagePermissions;
  onSendMessage?: () => void;
  onCreateProject?: () => void;
  onDelete?: () => void;
}

export function ClientHeader({
  client,
  permissions,
  onSendMessage,
  onCreateProject,
  onDelete,
}: ClientHeaderProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  // Optimistic local copy so the header reflects an edit immediately,
  // without waiting on a full server round-trip. Once getClientProfile is
  // backed by real Firestore, router.refresh() below will bring the rest
  // of the page (sidebar, overview, etc.) in sync too.
  const [displayClient, setDisplayClient] = useState(client);

  return (
    <div className="flex flex-col gap-6 pb-6 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)] sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="h-16 w-16 shrink-0 sm:h-20 sm:w-20">
          <AvatarImage src={displayClient.avatarUrl} alt={displayClient.name} />
          <AvatarFallback className="text-lg">
            {getInitials(displayClient.name)}
          </AvatarFallback>
        </Avatar>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {displayClient.name}
            </h1>
            <Badge variant={STATUS_VARIANT[displayClient.status]}>
              {STATUS_LABEL[displayClient.status]}
            </Badge>
          </div>
          {displayClient.company && (
            <p className="text-sm text-muted-foreground">
              {displayClient.company}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {displayClient.email}
            </span>
            {displayClient.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {displayClient.phone}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>Client since {formatDate(displayClient.createdAt)}</span>
            {displayClient.lastActiveAt && (
              <span>
                Last active {formatRelativeTime(displayClient.lastActiveAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {permissions.canEditClient && (
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit Client
          </Button>
        )}
        {permissions.canSendMessage && (
          <Button variant="outline" size="sm" onClick={onSendMessage}>
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            Send Message
          </Button>
        )}
        {permissions.canCreateProject && (
          <Button size="sm" onClick={onCreateProject}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Project
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="More actions">
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {permissions.canDeleteClient && (
              <DropdownMenuItem
                onClick={onDelete}
                className="text-danger focus:text-danger"
              >
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <EditClientDialog
        client={displayClient}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={(updated) => {
          setDisplayClient(updated);
          router.refresh();
        }}
      />
    </div>
  );
}
