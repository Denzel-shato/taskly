"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";

export interface CommandBarItem {
  label: string;
  href: string;
  group?: string;
  description?: string;
}

export function CommandBar({ items }: { items: CommandBarItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) =>
      \`\${item.label} \${item.group ?? ""} \${item.description ?? ""}\`
        .toLowerCase()
        .includes(term),
    );
  }, [items, query]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else setQuery("");
  }, [open]);

  function goTo(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        className="taskly-command-trigger"
        onClick={() => setOpen(true)}
        aria-label="Open Taskly search"
      >
        <Search size={16} aria-hidden="true" />
        <span>Search Taskly</span>
        <kbd>⌘ K</kbd>
      </button>

      {open && (
        <div className="taskly-command-overlay" onMouseDown={() => setOpen(false)}>
          <section
            className="taskly-command-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="taskly-command-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2 id="taskly-command-title" className="taskly-sr-only">
              Search Taskly
            </h2>
            <div className="taskly-command-input-row">
              <Search size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && filtered[0]) {
                    goTo(filtered[0].href);
                  }
                }}
                placeholder="Search pages and workspaces…"
                aria-label="Search pages and workspaces"
              />
              <button
                type="button"
                className="taskly-icon-button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="taskly-command-results">
              <p className="taskly-command-caption">
                {query.trim() ? "Results" : "Quick navigation"}
              </p>
              {filtered.length ? (
                <ul>
                  {filtered.map((item) => (
                    <li key={item.href}>
                      <button type="button" onClick={() => goTo(item.href)}>
                        <span>
                          <strong>{item.label}</strong>
                          {item.group && <small>{item.group}</small>}
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="taskly-command-empty">No matching pages.</p>
              )}
            </div>
            <div className="taskly-command-footer">
              <span>Navigate</span>
              <span><kbd>↵</kbd> open</span>
              <span><kbd>esc</kbd> close</span>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
