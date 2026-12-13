import Link from "next/link";
import type { ReactNode } from "react";
import { CommandBar } from "./CommandBar";
import { ThemeToggle } from "./ThemeToggle";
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

export interface AppShellProps {
  title: string;
  breadcrumb?: string[];
  activeHref: string;
  navGroups: TasklyNavGroup[];
  mobileItems: TasklyNavItem[];
  sectionTabs?: TasklySectionTab[];
  activeSectionHref?: string;
  user: { name: string; email: string; initials?: string };
  children: ReactNode;
  actions?: ReactNode;
}

function isActive(href: string, activeHref: string) {
  return activeHref === href || (href !== "/dashboard" && activeHref.startsWith(`${href}/`));
}

function Brand() {
  return (
    <Link href="/dashboard" className="taskly-brand" aria-label="Taskly workspace home">
      <span className="taskly-brand__mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 18 18" focusable="false">
          <path fill="currentColor" d="M2 2h14v4h-1V4h-5v11h3v1H5v-1h3V4H3v2H2Z" />
        </svg>
      </span>
      <span>Taskly</span>
    </Link>
  );
}

export function AppShell({
  title,
  breadcrumb = [],
  activeHref,
  navGroups,
  mobileItems,
  sectionTabs,
  activeSectionHref,
  user,
  children,
  actions,
}: AppShellProps) {
  const commandItems = navGroups.flatMap((group) =>
    group.items.map((item) => ({
      label: item.label,
      href: item.href,
      group: group.label,
    })),
  );

  return (
    <div className="taskly-ui">
      <div className="taskly-app-shell">
        <aside className="taskly-sidebar" aria-label="Workspace sidebar">
          <Brand />
          <nav className="taskly-sidebar-nav" aria-label="Primary navigation">
            {navGroups.map((group) => (
              <section className="taskly-nav-group" key={group.label}>
                <h2 className="taskly-nav-group__label">{group.label}</h2>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`taskly-nav-link ${isActive(item.href, activeHref) ? "is-active" : ""}`}
                        aria-current={isActive(item.href, activeHref) ? "page" : undefined}
                      >
                        <span className="taskly-nav-link__icon" aria-hidden="true">{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
          <div className="taskly-sidebar-user">
            <span className="taskly-avatar" aria-hidden="true">
              {user.initials ?? user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <span className="taskly-sidebar-user__copy">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
        </aside>

        <div className="taskly-shell-main">
          <div className="taskly-mobile-topbar">
            <Brand />
          </div>

          <header className="taskly-topbar">
            <div className="taskly-topbar__title">
              {breadcrumb.length > 0 && (
                <p className="taskly-breadcrumb">{breadcrumb.join(" / ")}</p>
              )}
              <h1>{title}</h1>
            </div>
            <div className="taskly-topbar__actions">
              <CommandBar items={commandItems} />
              <ThemeToggle />
              {actions}
            </div>
          </header>

          {sectionTabs && sectionTabs.length > 0 && (
            <SectionTabs
              items={sectionTabs}
              activeHref={activeSectionHref ?? sectionTabs[0].href}
            />
          )}
          <main className="taskly-main-content">{children}</main>

          <nav className="taskly-mobile-nav" aria-label="Mobile primary navigation">
            {mobileItems.slice(0, 5).map((item) => (
              <Link
                href={item.href}
                key={item.href}
                className={`taskly-mobile-nav__item ${isActive(item.href, activeHref) ? "is-active" : ""}`}
                aria-current={isActive(item.href, activeHref) ? "page" : undefined}
              >
                <span aria-hidden="true">{item.icon}</span>
                <small>{item.shortLabel ?? item.label}</small>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
