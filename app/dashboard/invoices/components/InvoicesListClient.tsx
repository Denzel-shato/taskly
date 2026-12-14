"use client";

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { SectionHeading } from "@/app/components/taskly/primitives/SectionHeading";
import { InvoicesSummaryCards } from "./InvoicesSummaryCards";
import { InvoicesTable } from "./InvoicesTable";
import { getInvoicesList } from "../lib/get-invoices-list";
import type { InvoiceListItem } from "../../clients/[clientsUid]/types/invoice";
import styles from "./InvoicesList.module.css";

function InvoicesListSkeleton() {
  return (
    <div className={styles.skeleton} role="status">
      <span className="taskly-sr-only">Loading invoices</span>
      <div className={styles.skeletonMetrics}>
        {Array.from({ length: 4 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>
      <div className={styles.skeletonRows}>
        {Array.from({ length: 6 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>
    </div>
  );
}

export function InvoicesListClient() {
  const profile = useAuthstore((state) => state.profile);

  const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [asOf, setAsOf] = useState<number | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!profile?.uid) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setAsOf(null);

    getInvoicesList(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setInvoices(result);
        setAsOf(Date.now());
        setLoading(false);
      })
      .catch((err) => {
        console.error("[InvoicesListClient] getInvoicesList failed:", err);
        if (cancelled) return;
        setError("Couldn't load invoices. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, retryCount]);

  return (
    <main className={styles.page}>
      <SectionHeading
        title="Invoices"
        eyebrow="Finance"
        description="A clear view of what has been billed, collected and is still due."
        as="h1"
      />

      {loading ? (
        <InvoicesListSkeleton />
      ) : error ? (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <InvoicesSummaryCards invoices={invoices} asOf={asOf ?? 0} />
          <InvoicesTable invoices={invoices} asOf={asOf ?? 0} />
        </>
      )}
    </main>
  );
}
