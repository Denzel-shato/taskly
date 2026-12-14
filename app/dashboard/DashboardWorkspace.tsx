"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Plus, type LucideIcon } from "lucide-react";
import type { Profile } from "./page";
import { getSearchIndex, type SearchIndex } from "./lib/get-search-index";
import { searchDashboard } from "./lib/search-dashboard";
import { AppShell, type TasklyNavGroup, type TasklyNavItem } from "../components/taskly/shell/AppShell";

type NavItem = { label: string; href: string; icon: LucideIcon };
const root = "/dashboard";
const agencyPrimary = [root, root + "/clients", root + "/projects", root + "/invoices"];
const resultGroups = { client: "Clients", project: "Projects", invoice: "Invoices" };
const quickAdd = [
  { label: "New client", href: root + "/clients" },
  { label: "New project", href: root + "/projects" },
  { label: "New invoice", href: root + "/invoices" },
];

export function DashboardWorkspace({ profile, email, photoURL, pathname, navItems, onLogout, children }: {
  profile: Profile | null;
  email: string;
  photoURL?: string | null;
  pathname: string;
  navItems: NavItem[];
  onLogout: () => void;
  children: ReactNode;
}) {
  const agencyId = profile?.accountType === "agency" ? profile.uid : undefined;
  const [searchSnapshot, setSearchSnapshot] = useState<{ uid: string; index: SearchIndex } | null>(null);
  useEffect(() => {
    if (!agencyId) return;
    let cancelled = false;
    getSearchIndex(agencyId).then(index => {
      if (!cancelled) setSearchSnapshot({ uid: agencyId, index });
    }).catch(error => console.error("[Workspace] search index failed", error));
    return () => { cancelled = true; };
  }, [agencyId]);

  const items: TasklyNavItem[] = navItems.map(({ label, href, icon: Icon }) => ({
    label, href, icon: <Icon size={16} strokeWidth={1.8} />, shortLabel: href === root ? "Home" : undefined,
  }));
  const groups: TasklyNavGroup[] = [
    { label: "Workspace", items: items.filter(item => agencyPrimary.includes(item.href)) },
    { label: "Operations", items: items.filter(item => ["/messages", "/documents", "/calendar"].some(suffix => item.href === root + suffix)) },
    { label: "Account", items: items.filter(item => item.href === root + "/settings") },
  ].filter(group => group.items.length > 0);
  const mobileItems = agencyId ? items.filter(item => agencyPrimary.includes(item.href)) : items;
  const active = items.find(item => item.href !== root && (pathname === item.href || pathname.startsWith(item.href + "/"))) ?? items[0];
  const title = active?.label ?? "Dashboard";
  const permittedQuickAdd = agencyId ? quickAdd.filter(option => items.some(item => item.href === option.href)) : [];
  const index = searchSnapshot?.uid === agencyId ? searchSnapshot?.index : undefined;
  function recordSearch(query: string) {
    if (!index || !agencyId) return [];
    return searchDashboard(index, query).map(result => ({
      label: result.title, href: result.href, group: resultGroups[result.type], description: result.subtitle,
    }));
  }

  return (
    <AppShell workspace title={title} breadcrumb={pathname === root ? [] : ["Workspace", title]}
      activeHref={pathname} navGroups={groups} mobileItems={mobileItems}
      workspaceName={profile?.companyName || profile?.fullName || "Taskly"}
      user={{ name: profile?.fullName || email || "Account", email, imageUrl: profile?.logoUrl?.trim() || photoURL?.trim() || undefined }}
      recordSearch={recordSearch} onLogout={onLogout}
      actions={permittedQuickAdd.length > 0 ? (
        <Dropdown.Root modal={false}>
          <Dropdown.Trigger asChild>
            <button type="button" className="taskly-quick-trigger" aria-label="Quick add">
              <Plus size={16} aria-hidden="true" /><span>Quick add</span>
            </button>
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content className="taskly-menu" align="end" sideOffset={6}>
              {permittedQuickAdd.map(option => (
                <Dropdown.Item key={option.href} asChild><Link href={option.href}>{option.label}</Link></Dropdown.Item>
              ))}
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
      ) : undefined}>
      {children}
    </AppShell>
  );
}
