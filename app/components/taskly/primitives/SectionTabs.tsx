import Link from "next/link";

export interface TasklySectionTab {
  label: string;
  href: string;
  count?: number;
}

export function SectionTabs({
  items,
  activeHref,
  ariaLabel = "Record sections",
}: {
  items: TasklySectionTab[];
  activeHref: string;
  ariaLabel?: string;
}) {
  return (
    <nav className="taskly-section-tabs" aria-label={ariaLabel}>
      <ul>
        {items.map((item) => {
          const active = activeHref === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={active ? "is-active" : undefined}
                aria-current={active ? "page" : undefined}
              >
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span className="taskly-section-tabs__count">{item.count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
