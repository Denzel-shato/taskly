"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, MessageSquarePlus, MoreHorizontal, Pencil, Phone, Plus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/DropDownMenu";
import { EditClientDialog } from "./EditClientDialog";
import { formatDate } from "../lib/format";
import type { Client } from "../types/client";
import type { ClientPagePermissions } from "../lib/permissions/client-permissions";
import styles from "./ClientFile.module.css";

interface ClientHeaderProps {
  client: Client;
  permissions: ClientPagePermissions;
  onClientUpdated?: (updated: Client) => void;
  onCreateProject?: () => void;
  onDelete?: () => void;
}

export function ClientHeader({ client, permissions, onClientUpdated, onCreateProject, onDelete }: ClientHeaderProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  async function copyContact(value: string, label: string) {
    if (!navigator.clipboard?.writeText) {
      setCopyFeedback("Clipboard access is unavailable in this browser.");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setCopyFeedback(label + " copied.");
    } catch {
      setCopyFeedback("Couldn't copy " + label.toLowerCase() + ". Please copy it manually.");
    }
  }

  const statusLabel = client.status === "active" ? "Active" : "Invitation pending";
  const dateLabel = client.status === "active" ? "Client since " : "Invited ";
  const relationshipDate = client.status === "active" ? client.activatedAt ?? client.createdAt : client.createdAt;

  return (
    <header className={styles.header}>
      <div className={styles.headerIdentity}>
        <p className={styles.headerEyebrow}><Link href="/dashboard/clients">Clients</Link> / Client file</p>
        <h1 className={styles.headerTitle}>{client.name}</h1>
        {client.company ? <p className={styles.headerCompany}>{client.company}</p> : null}
        <div className={styles.headerMeta}>
          <span className={styles.relationship}>
            <span className={styles.statusGlyph + (client.status === "pending" ? " " + styles.statusGlyphPending : "")} aria-hidden="true" />
            {statusLabel}
          </span>
          <a className={styles.headerContact} href={"mailto:" + client.email}><Mail size={12} aria-hidden="true" />{client.email}</a>
          {client.phone ? <a className={styles.headerContact} href={"tel:" + client.phone.replace(/[^+\\d]/g, "")}><Phone size={12} aria-hidden="true" />{client.phone}</a> : null}
          <span className={styles.headerDate}>{dateLabel}{formatDate(relationshipDate)}</span>
        </div>
        {copyFeedback ? <p className={styles.copyFeedback} role="status">{copyFeedback}</p> : null}
      </div>
      <div className={styles.headerActions}>
        {permissions.canEditClient ? <button type="button" className={styles.headerAction + " " + styles.editAction} onClick={() => setEditOpen(true)}><Pencil size={13} aria-hidden="true" />Edit client</button> : null}
        {permissions.canSendMessage ? <button type="button" className={styles.headerAction} onClick={() => router.push("/dashboard/clients/" + client.uid + "/chat")}><MessageSquarePlus size={13} aria-hidden="true" />Send message</button> : null}
        {permissions.canCreateProject ? <button type="button" className={styles.headerAction + " " + styles.headerActionPrimary} onClick={onCreateProject}><Plus size={13} aria-hidden="true" />Create project</button> : null}
        <DropdownMenu>
          <DropdownMenuTrigger asChild><button type="button" className={styles.moreMenuTrigger} aria-label="More client actions"><MoreHorizontal size={14} aria-hidden="true" />More</button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {permissions.canEditClient ? <DropdownMenuItem onClick={() => setEditOpen(true)}>Edit client</DropdownMenuItem> : null}
            <DropdownMenuItem onClick={() => void copyContact(client.email, "Email address")}>Copy email</DropdownMenuItem>
            {client.phone ? <DropdownMenuItem onClick={() => void copyContact(client.phone ?? "", "Phone number")}>Copy phone</DropdownMenuItem> : null}
            {permissions.canDeleteClient && onDelete ? <DropdownMenuItem onClick={onDelete} className="text-danger focus:text-danger">Delete client</DropdownMenuItem> : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <EditClientDialog
        key={[client.uid, client.name, client.company ?? "", client.phone ?? "", client.notes ?? "", client.address ?? "", client.website ?? "", client.timezone ?? "", client.industry ?? "", (client.tags ?? []).join(",")].join(":")}
        client={client} open={editOpen} onOpenChange={setEditOpen}
        onSaved={(updated) => onClientUpdated?.(updated)}
      />
    </header>
  );
}
