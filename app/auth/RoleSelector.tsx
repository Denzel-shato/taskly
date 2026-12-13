"use client";

import { Building2, User } from "lucide-react";
export type Role = "agency" | "client";

const roles = [
  { id: "agency" as const, title: "Agency", description: "Manage clients and projects, send invoices and keep client conversations together.", icon: Building2 },
  { id: "client" as const, title: "Client", description: "Follow your projects, review updates and communicate with your agency.", icon: User },
];

export default function RoleSelector({ selected, onSelect }: { selected: Role | null; onSelect: (role: Role) => void }) {
  return (
    <div className="taskly-role-list" role="group" aria-label="Account type">
      {roles.map(({ id, title, description, icon: Icon }) => (
        <button key={id} type="button" className="taskly-role-row" aria-pressed={selected === id} onClick={() => onSelect(id)}>
          <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
          <span><strong>{title}</strong><span>{description}</span></span>
          <span className="taskly-role-mark" aria-hidden="true">{selected === id ? "✓" : ""}</span>
        </button>
      ))}
    </div>
  );
}
