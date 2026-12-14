"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Users } from "lucide-react";
// import { MoreHorizontal, ExternalLink, Mail, Phone, Trash2 } from "lucide-react";
// import { useRef, useState } from "react";
import type { Client } from "./types/client";
import ClientStatusBadge from "./ClientStatusBadge";

interface ClientTableProps {
  clients: Client[];
}

// Commented out for now — three of these four actions (Send email, Call,
// Delete) have no real handler wired up, and "View profile" just
// duplicates what clicking the row already does. Re-enable once those
// have real implementations rather than leaving a menu that mostly does
// nothing.
//
// function ActionMenu({ clientId }: { clientId: string }) {
//   const [open, setOpen] = useState(false);
//   const ref = useRef<HTMLDivElement>(null);
//
//   const options = [
//     { label: "View profile", icon: ExternalLink, href: `/dashboard/clients/${clientId}` },
//     { label: "Send email", icon: Mail },
//     { label: "Call", icon: Phone },
//     { label: "Delete", icon: Trash2, danger: true },
//   ];
//
//   return (
//     <div ref={ref} className="relative">
//       <button
//         onClick={(e) => {
//           e.stopPropagation();
//           setOpen((o) => !o);
//         }}
//         onBlur={() => setTimeout(() => setOpen(false), 150)}
//         className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted-foreground)] opacity-0 transition-all hover:bg-[var(--muted)] hover:text-[var(--foreground)] group-hover:opacity-100"
//       >
//         <MoreHorizontal className="h-4 w-4" />
//       </button>
//
//       {open && (
//         <motion.div
//           initial={{ opacity: 0, y: -4, scale: 0.97 }}
//           animate={{ opacity: 1, y: 0, scale: 1 }}
//           exit={{ opacity: 0, y: -4, scale: 0.97 }}
//           transition={{ duration: 0.13 }}
//           className="absolute right-0 top-[calc(100%+6px)] z-20 w-44 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xl shadow-black/10 backdrop-blur-xl dark:shadow-black/30"
//         >
//           {options.map((opt) =>
//             opt.href ? (
//               <Link
//                 key={opt.label}
//                 href={opt.href}
//                 className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
//               >
//                 <opt.icon className="h-[13px] w-[13px] text-[var(--muted-foreground)]" />
//                 {opt.label}
//               </Link>
//             ) : (
//               <button
//                 key={opt.label}
//                 className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] transition-colors hover:bg-[var(--muted)] ${
//                   opt.danger
//                     ? "text-rose-500 dark:text-rose-400"
//                     : "text-[var(--foreground)]"
//                 }`}
//               >
//                 <opt.icon
//                   className={`h-[13px] w-[13px] ${
//                     opt.danger ? "text-rose-400" : "text-[var(--muted-foreground)]"
//                   }`}
//                 />
//                 {opt.label}
//               </button>
//             )
//           )}
//         </motion.div>
//       )}
//     </div>
//   );
// }

export default function ClientTable({ clients }: ClientTableProps) {
  const prefersReducedMotion = useReducedMotion();

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] py-20 text-center backdrop-blur-xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--muted)]">
          <Users className="h-6 w-6 text-[var(--muted-foreground)]" />
        </div>
        <p className="mt-4 text-[14px] font-medium text-[var(--foreground)]">
          No clients found
        </p>
        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="taskly-agency-client-table-wrap overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] backdrop-blur-xl"
    >
      {/* Desktop table */}
      <div className="taskly-agency-client-table-scroll hidden overflow-x-auto md:block">
        <table className="taskly-agency-client-table w-full">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-[11.5px] uppercase tracking-wide text-[var(--muted-foreground)]">
              <th className="px-5 py-3.5 font-medium">Client</th>
              <th className="px-5 py-3.5 font-medium">Status</th>
              <th className="px-5 py-3.5 font-medium">Projects</th>
              <th className="px-5 py-3.5 font-medium">Revenue</th>
              <th className="px-5 py-3.5 font-medium">Last Contact</th>
              {/* <th className="px-5 py-3.5 font-medium text-right">Actions</th> */}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {clients.map((client, i) => (
              <motion.tr
                key={client.id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={prefersReducedMotion ? { duration: 0 } : {
                  duration: 0.3,
                  delay: 0.05 * i,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { backgroundColor: "var(--muted)" }}
                className="group cursor-pointer transition-colors"
              >
                <td className="px-5 py-4">
                  <Link
                    href={`/dashboard/clients/${client.id}`}
                    className="flex items-center gap-3"
                  >
                    <div className="taskly-agency-client-avatar flex h-9 w-9 shrink-0 items-center justify-center text-[12px] font-semibold">
                      {client.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[var(--foreground)] group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                        {client.name}
                      </p>
                      <p className="truncate text-[12px] text-[var(--muted-foreground)]">
                        {client.company}
                      </p>
                    </div>
                  </Link>
                </td>
                <td className="px-5 py-4">
                  <ClientStatusBadge status={client.status} />
                </td>
                <td className="px-5 py-4">
                  <span className="text-[13px] text-[var(--foreground)]">
                    {client.activeProjects > 0 ? (
                      <>
                        <span className="font-medium">
                          {client.activeProjects}
                        </span>
                        <span className="text-[var(--muted-foreground)]">
                          {" "}
                          active
                        </span>
                      </>
                    ) : (
                      <span className="text-[var(--muted-foreground)]">—</span>
                    )}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-[13px] font-medium text-[var(--foreground)]">
                    {client.revenue > 0 ? (
                      `$${client.revenue.toLocaleString()}`
                    ) : (
                      <span className="font-normal text-[var(--muted-foreground)]">
                        —
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-5 py-4 text-[13px] text-[var(--muted-foreground)]">
                  {client.lastContact}
                </td>
                {/* <td className="px-5 py-4 text-right">
                  <ActionMenu clientId={client.id} />
                </td> */}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="taskly-agency-mobile-client-list divide-y divide-[var(--border)] md:hidden">
        {clients.map((client, i) => (
          <motion.div
            key={client.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3, delay: 0.05 * i }}
            className="p-4"
          >
            <div className="flex items-center gap-3">
              <div className="taskly-agency-client-avatar flex h-10 w-10 shrink-0 items-center justify-center text-[12px] font-semibold">
                {client.initials}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/dashboard/clients/${client.id}`}>
                  <p className="truncate text-[13.5px] font-medium text-[var(--foreground)]">
                    {client.name}
                  </p>
                  <p className="truncate text-[12px] text-[var(--muted-foreground)]">
                    {client.company}
                  </p>
                </Link>
              </div>
              <ClientStatusBadge status={client.status} />
            </div>
            <div className="mt-3 flex items-center justify-between text-[12px] text-[var(--muted-foreground)]">
              <span>
                {client.revenue > 0
                  ? `$${client.revenue.toLocaleString()}`
                  : "No revenue yet"}
              </span>
              <span>{client.lastContact}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
