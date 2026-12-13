"use client";

import { useEffect, useMemo, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";

export interface CommandBarItem {
  label: string;
  href: string;
  group?: string;
  description?: string;
}

export function CommandBar({ items, recordSearch }: { items: CommandBarItem[]; recordSearch?: (query: string) => CommandBarItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    const pages = items.filter((item) =>
      `${item.label} ${item.group ?? ""} ${item.description ?? ""}`
        .toLowerCase()
        .includes(term),
    );
    return [...(recordSearch?.(query) ?? []), ...pages];
  }, [items, query, recordSearch]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }

  function goTo(href: string) {
    changeOpen(false);
    router.push(href);
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={changeOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          className="taskly-command-trigger"
          aria-label="Search Taskly ⌘ K"
          aria-keyshortcuts="Meta+K Control+K"
        >
          <Search size={16} aria-hidden="true" />
          <span>Search Taskly</span>
          <kbd aria-hidden="true">⌘ K</kbd>
        </button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="taskly-command-overlay" />
        <DialogPrimitive.Content className="taskly-command-dialog">
          <DialogPrimitive.Title className="taskly-sr-only">
            Search Taskly
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="taskly-sr-only">
            Search and navigate to permitted workspace pages and records.
          </DialogPrimitive.Description>
          <div className="taskly-command-input-row">
            <Search size={18} aria-hidden="true" />
            <input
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
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                className="taskly-icon-button"
                aria-label="Close search"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </DialogPrimitive.Close>
          </div>
          <div className="taskly-command-results">
            <p className="taskly-command-caption">
              {query.trim() ? "Results" : "Quick navigation"}
            </p>
            {filtered.length ? (
              <ul>
                {filtered.map((item) => (
                  <li key={item.href + "|" + item.label}>
                    <button type="button" onClick={() => goTo(item.href)}>
                      <span>
                        <strong>{item.label}</strong>
                        {(item.group || item.description) && <small>{[item.group, item.description].filter(Boolean).join(" · ")}</small>}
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
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
