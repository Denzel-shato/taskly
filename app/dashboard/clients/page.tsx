"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import ClientStats from "./ClientStats";
import ClientSearch from "./ClientSearch";
import ClientTable from "./ClientTable";
import AddClientModal from "./AddClientModal";
import EmptyClientsState from "./EmptyClientsState";
import ToastStack from "./ToastStake";
import { useToast } from "./hooks/useToast";
import {
  createAgencyClientRelationship,
  subscribeToAgencyClients,
} from "./services/AgencyClients";
import type { ClientFormValues } from "./lib/clientFormSchema";
import type { Client, ClientStatus } from "./types/client";
import { useAuthstore } from "@/app/lib/store/authStore"; // adjust if your store lives elsewhere
import { getLifetimeRevenue } from "./[clientsUid]/lib/get-lifetime-revenue";

// Firestore Timestamp | Date | string | number -> Date, defensively.
function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate();
  }
  return null;
}

export default function ClientsPage() {
  const profile = useAuthstore((state) => state.profile);

  const [clients, setClients] = useState<Client[]>([]);
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClientStatus | "all">("all");
  const [sort, setSort] = useState("name-asc");

  const [revenue, setRevenue] = useState({ total: 0, lastYear: 0 });

  const { toasts, showToast, dismissToast } = useToast();

  // Real-time relationship list, scoped to the current agency (currentUser.uid).
  useEffect(() => {
    let cancelled = false;

    if (!profile?.uid) {
      if (!cancelled) {
        setClients([]);
        setIsLoadingClients(false);
      }
      return () => {
        cancelled = true;
      };
    }

    setIsLoadingClients(true);
    const unsubscribe = subscribeToAgencyClients(
      profile.uid,
      (nextClients) => {
        if (cancelled) return;
        setClients(nextClients);
        setIsLoadingClients(false);
      },
      (error) => {
        if (cancelled) return;
        console.error("Failed to load clients:", error);
        showToast(
          "Couldn't load your clients. Check your connection and try again.",
          "error"
        );
        setIsLoadingClients(false);
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [profile?.uid, showToast]);

  // Real revenue figures, computed from actual paid invoices rather
  // than the stale/unmaintained `revenue` field on each client doc.
  useEffect(() => {
    if (!profile?.uid) {
      setRevenue({ total: 0, lastYear: 0 });
      return;
    }
    let cancelled = false;
    getLifetimeRevenue(profile.uid)
      .then((result) => {
        if (!cancelled) setRevenue(result);
      })
      .catch((error) => {
        console.error("Failed to load revenue figures:", error);
      });
    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  const handleAddClient = async (values: ClientFormValues) => {
    if (!profile?.uid) {
      showToast("You need to be signed in to add a client.", "error");
      throw new Error("Not authenticated");
    }

    try {
      // Status (active/pending) is resolved automatically based on whether the
      // email matches an existing account — not from the form's status toggle.
      await createAgencyClientRelationship(profile.uid, {
        name: values.name,
        email: values.email,
        company: values.company,
        phone: values.phone,
        notes: values.notes,
      });
      showToast(`${values.name} was added to your clients.`, "success");
    } catch (error) {
      console.error("Failed to add client:", error);
      showToast(
        "Something went wrong while saving. Please try again.",
        "error"
      );
      throw error;
    }
  };

  const clientStats = useMemo(() => {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let total = 0;
    let active = 0;
    let pending = 0;
    let newThisMonth = 0;

    for (const c of clients) {
      total += 1;
      if (c.status === "active") active += 1;
      if (c.status === "pending") pending += 1;

      const createdAt = toDate(c.createdAt);
      if (createdAt && createdAt >= startOfThisMonth) newThisMonth += 1;
    }

    return { total, active, pending, newThisMonth };
  }, [clients]);

  const filtered = useMemo(() => {
    let result = [...clients];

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
  }, [clients, search, statusFilter, sort]);

  return (
    <div className="taskly-agency-list-page taskly-agency-clients">
      <div className="taskly-agency-list-container mx-auto max-w-7xl space-y-6 px-5 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="taskly-agency-list-header flex items-start justify-between gap-4"
        >
          <div>
            <p className="taskly-eyebrow">Relationships</p>
            <h1>Clients</h1>
            <p>Keep client details, project work and account history together.</p>
          </div>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsModalOpen(true)}
            aria-label="Add client"
            className="taskly-agency-primary-action flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium text-white"
          >
            <UserPlus className="h-[15px] w-[15px]" />
            <span className="hidden sm:inline">Add client</span>
          </motion.button>
        </motion.div>

        {/* Stats */}
        <ClientStats
          total={clientStats.total}
          active={clientStats.active}
          pending={clientStats.pending}
          totalRevenue={revenue.total}
          newThisMonth={clientStats.newThisMonth}
          revenueLastYear={revenue.lastYear}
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

        {/* Table / Empty state */}
        {isLoadingClients ? (
          <div className="taskly-agency-list-loading" role="status" aria-label="Loading clients">
            <span /><span /><span /><span />
          </div>
        ) : clients.length === 0 ? (
          <EmptyClientsState onAddClient={() => setIsModalOpen(true)} />
        ) : (
          <div className="taskly-agency-client-results">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12.5px] text-[var(--muted-foreground)]">
                {isLoadingClients
                  ? "Loading clients..."
                  : `${filtered.length} ${
                      filtered.length === 1 ? "client" : "clients"
                    }`}
              </p>
            </div>
            <ClientTable clients={filtered} />
          </div>
        )}
      </div>

      <AddClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddClient}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
