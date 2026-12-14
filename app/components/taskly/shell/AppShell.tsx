"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal, LogOut, Settings, UserRound, X } from "lucide-react";
import { CommandBar, type CommandBarItem } from "./CommandBar";
import { ThemeToggle } from "./ThemeToggle";
import { TasklyLogo } from "../brand/TasklyLogo";
import { SectionTabs, type TasklySectionTab } from "../primitives/SectionTabs";

export interface TasklyNavItem {
  label: string;
  href: string;
  icon: ReactNode;
  shortLabel?: string;
}

export interface TasklyNavGroup {
  label: string;
  items: TasklyNavItem[];
}

type ShellUser = { name: string; email: string; initials?: string; imageUrl?: string };

export interface AppShellProps {
  title: string;
  breadcrumb?: string[];
  activeHref: string;
  navGroups: TasklyNavGroup[];
  mobileItems: TasklyNavItem[];
  sectionTabs?: TasklySectionTab[];
  activeSectionHref?: string;
  user: ShellUser;
  workspaceName?: string;
  recordSearch?: (query: string) => CommandBarItem[];
  onLogout?: () => void;
  children: ReactNode;
  actions?: ReactNode;
  workspace?: boolean;
  showTopbar?: boolean;
}

function isActive(href: string, activeHref: string) {
  return activeHref === href || (href !== "/dashboard" && activeHref.startsWith(href + "/"));
}

function AccountMenu({ user, onLogout }: { user: ShellUser; onLogout: () => void }) {
  const imageUrl = user.imageUrl?.trim();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger asChild>
        <button type="button" className="taskly-account-trigger" aria-label={`Open account menu for ${user.name || user.email}`}>
          <span className="taskly-account-avatar" aria-hidden="true">
            {imageUrl && !imageFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="" onError={() => setImageFailed(true)} />
            ) : (
              <span className="taskly-account-avatar__fallback"><UserRound size={14} aria-hidden="true" /></span>
            )}
          </span>
          <span className="taskly-account-name">{user.name}</span>
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content className="taskly-menu" align="end" sideOffset={6}>
          <div className="taskly-menu-identity">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <Dropdown.Item asChild>
            <Link href="/dashboard/settings"><Settings size={16} aria-hidden="true" />Account settings</Link>
          </Dropdown.Item>
          <Dropdown.Item onSelect={onLogout}><LogOut size={16} aria-hidden="true" />Log out</Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

function MoreNavigation({ items, activeHref }: { items: TasklyNavItem[]; activeHref: string }) {
  const active = items.some(item => isActive(item.href, activeHref));
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" className={"taskly-mobile-nav__item" + (active ? " is-active" : "")}>
          <span aria-hidden="true"><MoreHorizontal size={20} /></span><small>More</small>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="taskly-dialog-overlay" />
        <Dialog.Content className="taskly-dialog taskly-more-dialog">
          <div className="taskly-dialog__header">
            <Dialog.Title className="taskly-dialog__title">More workspace sections</Dialog.Title>
            <Dialog.Close asChild><button type="button" className="taskly-icon-button" aria-label="Close more menu"><X size={18} aria-hidden="true" /></button></Dialog.Close>
          </div>
          <Dialog.Description className="taskly-sr-only">Navigate to the remaining workspace sections.</Dialog.Description>
          <nav aria-label="More workspace navigation">
            {items.map(item => (
              <Dialog.Close key={item.href} asChild>
                <Link href={item.href} className="taskly-more-link" aria-current={isActive(item.href, activeHref) ? "page" : undefined}>
                  <span aria-hidden="true">{item.icon}</span>{item.label}
                </Link>
              </Dialog.Close>
            ))}
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AppShell({
  title, breadcrumb = [], activeHref, navGroups, mobileItems, sectionTabs,
  activeSectionHref, user, workspaceName, recordSearch, onLogout, children,
  actions, workspace = false, showTopbar = true,
}: AppShellProps) {
  const allItems = navGroups.flatMap(group => group.items);
  const commandItems = navGroups.flatMap(group => group.items.map(item => ({
    label: item.label, href: item.href, group: group.label,
  })));
  const primaryItems = mobileItems.slice(0, allItems.length > 5 ? 4 : 5);
  const moreItems = allItems.filter(item => !primaryItems.some(primary => primary.href === item.href));
  return (
    <div className={"taskly-ui" + (workspace ? " taskly-workspace" : "")}>
      <a className="taskly-skip-link" href="#taskly-main">Skip to main content</a>
      <div className="taskly-app-shell">
        <aside className="taskly-sidebar" aria-label="Workspace sidebar">
          <Link href="/dashboard" className="taskly-brand"><TasklyLogo size={30} /><span className="taskly-brand__wordmark">Taskly</span></Link>
          {workspaceName && <div className="taskly-workspace-identity"><span>Workspace</span><strong>{workspaceName}</strong></div>}
          <nav className="taskly-sidebar-nav" aria-label="Primary navigation">
            {navGroups.map(group => (
              <section className="taskly-nav-group" key={group.label}>
                <h2 className="taskly-sr-only">{group.label}</h2>
                <ul>
                  {group.items.map(item => (
                    <li key={item.href}>
                      <Link href={item.href} className={"taskly-nav-link" + (isActive(item.href, activeHref) ? " is-active" : "")}
                        aria-current={isActive(item.href, activeHref) ? "page" : undefined}>
                        <span className="taskly-nav-link__icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </aside>
        <div className="taskly-shell-main">
          {showTopbar && (
            <header className="taskly-topbar">
              <div className="taskly-topbar__title">
                {breadcrumb.length > 0 && <p className="taskly-breadcrumb">{breadcrumb.join(" / ")}</p>}
                {workspace ? <p className="taskly-route-title">{title}</p> : <h1>{title}</h1>}
              </div>
              <div className="taskly-topbar__actions">
                <CommandBar items={commandItems} recordSearch={recordSearch} />
                <ThemeToggle />
                {actions}
                {onLogout && <AccountMenu user={user} onLogout={onLogout} />}
              </div>
            </header>
          )}
          {sectionTabs && sectionTabs.length > 0 && <SectionTabs items={sectionTabs} activeHref={activeSectionHref ?? sectionTabs[0].href} />}
          <main className={"taskly-main-content" + (showTopbar ? "" : " taskly-main-content--wide")} id="taskly-main" tabIndex={-1}>{children}</main>
          <nav className="taskly-mobile-nav" aria-label="Mobile primary navigation" style={{ gridTemplateColumns: "repeat(" + (primaryItems.length + (moreItems.length ? 1 : 0)) + ", minmax(0, 1fr))" }}>
            {primaryItems.map(item => (
              <Link href={item.href} key={item.href} className={"taskly-mobile-nav__item" + (isActive(item.href, activeHref) ? " is-active" : "")}
                aria-current={isActive(item.href, activeHref) ? "page" : undefined}>
                <span aria-hidden="true">{item.icon}</span><small>{item.shortLabel ?? item.label}</small>
              </Link>
            ))}
            {moreItems.length > 0 && <MoreNavigation items={moreItems} activeHref={activeHref} />}
          </nav>
        </div>
      </div>
    </div>
  );
}
