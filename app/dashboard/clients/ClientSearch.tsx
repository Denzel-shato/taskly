"use client";

import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { ClientStatus } from "./types/client";

interface ClientSearchProps {
  search: string;
  onSearch: (v: string) => void;
  statusFilter: ClientStatus | "all";
  onStatusFilter: (v: ClientStatus | "all") => void;
  sort: string;
  onSort: (v: string) => void;
}

const statuses: { label: string; value: ClientStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Inactive", value: "inactive" },
];

const sortOptions = [
  { label: "Name (A–Z)", value: "name-asc" },
  { label: "Name (Z–A)", value: "name-desc" },
  { label: "Revenue (High)", value: "revenue-desc" },
  { label: "Revenue (Low)", value: "revenue-asc" },
  { label: "Last Contact", value: "lastContact" },
];

export default function ClientSearch({
  search,
  onSearch,
  statusFilter,
  onStatusFilter,
  sort,
  onSort,
}: ClientSearchProps) {
  return (
    <div className="taskly-agency-client-search flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="taskly-agency-search-field flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-[var(--muted-foreground)] transition-colors sm:max-w-xs">
        <Search className="h-[15px] w-[15px] shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search clients..."
          aria-label="Search clients"
          className="taskly-agency-search-input w-full bg-transparent text-[13px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
        />
      </div>

      <div className="taskly-agency-filter-row flex items-center gap-2.5">
        {/* Status filter pills */}
        <div className="taskly-agency-filter-group flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => onStatusFilter(s.value)}
              aria-pressed={statusFilter === s.value}
              className={`taskly-agency-filter-pill rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors ${
                statusFilter === s.value
                  ? "is-active bg-[var(--muted)] text-[var(--foreground)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="taskly-agency-sort relative flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5">
          <ArrowUpDown className="h-[13px] w-[13px] shrink-0 text-[var(--muted-foreground)]" />
          <select
            aria-label="Sort clients"
            value={sort}
            onChange={(e) => onSort(e.target.value)}
            className="appearance-none bg-transparent text-[12.5px] text-[var(--foreground)] focus:outline-none"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}