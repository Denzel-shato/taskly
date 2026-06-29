"use client";

import { motion } from "framer-motion";
import { MoreHorizontal, Users } from "lucide-react";
import type { Client, ClientStatus } from "./types/dashboard";
import EmptyState from "./EmptyState";

interface RecentClientsProps {
  clients: Client[];
}

const statusStyles: Record<ClientStatus, string> = {
  active: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-400/10 dark:text-emerald-400 dark:border-emerald-400/20",
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/20",
  inactive: "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:bg-rose-400/10 dark:text-rose-400 dark:border-rose-400/20",
};

const statusLabel: Record<ClientStatus, string> = {
  active: "Active",
  pending: "Pending",
  inactive: "Inactive",
};

function StatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11.5px] font-medium ${statusStyles[status]}`}
    >
      {statusLabel[status]}
    </span>
  );
}

export default function RecentClients({ clients }: RecentClientsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl shadow-black/10 dark:shadow-black/20 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
        <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">Recent Clients</h3>
        <button className="text-[12.5px] font-medium text-blue-500 hover:text-blue-400 dark:text-blue-400 dark:hover:text-blue-300">
          View all
        </button>
      </div>

      {clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients yet"
          description="New clients will show up here as soon as they join."
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full">
              <thead>
                <tr className="text-left text-[11.5px] uppercase tracking-wide text-[var(--muted-foreground)]">
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Company</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {clients.map((client) => (
                  <motion.tr
                    key={client.id}
                    whileHover={{ backgroundColor: "var(--muted)" }}
                    transition={{ duration: 0.15 }}
                    className="group"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[11px] font-semibold text-white">
                          {client.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[var(--foreground)]">
                            {client.name}
                          </p>
                          <p className="truncate text-[12px] text-[var(--muted-foreground)]">
                            {client.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[var(--muted-foreground)]">
                      {client.company}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={client.status} />
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[var(--muted-foreground)]">
                      {client.dateJoined}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button className="rounded-lg p-1.5 text-[var(--muted-foreground)] opacity-0 transition-opacity hover:bg-[var(--muted)] hover:text-[var(--foreground)] group-hover:opacity-100">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-2 p-3 md:hidden">
            {clients.map((client) => (
              <div
                key={client.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--muted)] p-3.5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[11px] font-semibold text-white">
                    {client.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-[var(--foreground)]">
                      {client.name}
                    </p>
                    <p className="truncate text-[12px] text-[var(--muted-foreground)]">
                      {client.company}
                    </p>
                  </div>
                  <StatusBadge status={client.status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-[12px] text-[var(--muted-foreground)]">
                  <span>Joined {client.dateJoined}</span>
                  <button className="text-blue-500 dark:text-blue-400">View</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}