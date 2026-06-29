"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import ClientStats from "./ClientStats";
import ClientSearch from "./ClientSearch";
import ClientTable from "./ClientTable";
import { mockClients, clientStats } from "./MockClients";
import type { ClientStatus } from "./types/client";

export default function ClientsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClientStatus | "all">("all");
  const [sort, setSort] = useState("name-asc");

  const filtered = useMemo(() => {
    let result = [...mockClients];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((c) => c.status === statusFilter);
    }

    result.sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "revenue-desc":
          return b.revenue - a.revenue;
        case "revenue-asc":
          return a.revenue - b.revenue;
        case "lastContact":
          return a.lastContact.localeCompare(b.lastContact);
        default:
          return 0;
      }
    });

    return result;
  }, [search, statusFilter, sort]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 lg:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-start justify-between gap-4"
        >
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[var(--foreground)]">
              Clients
            </h1>
            <p className="mt-0.5 text-[13.5px] text-[var(--muted-foreground)]">
              Manage your client relationships and track revenue.
            </p>
          </div>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-4 py-2.5 text-[13px] font-medium text-white shadow-md shadow-blue-500/20"
          >
            <UserPlus className="h-[15px] w-[15px]" />
            <span className="hidden sm:inline">Add Client</span>
          </motion.button>
        </motion.div>

        {/* Stats */}
        <ClientStats
          total={clientStats.total}
          active={clientStats.active}
          pending={clientStats.pending}
          totalRevenue={clientStats.totalRevenue}
        />

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <ClientSearch
            search={search}
            onSearch={setSearch}
            statusFilter={statusFilter}
            onStatusFilter={setStatusFilter}
            sort={sort}
            onSort={setSort}
          />
        </motion.div>

        {/* Table */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[12.5px] text-[var(--muted-foreground)]">
              {filtered.length} {filtered.length === 1 ? "client" : "clients"}
            </p>
          </div>
          <ClientTable clients={filtered} />
        </div>
      </div>
    </div>
  );
}