"use client";

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { SectionHeading } from "@/app/components/taskly/primitives/SectionHeading";
import { InvoicesSummaryCards } from "./InvoicesSummaryCards";
import { InvoicesTable } from "./InvoicesTable";
import { getInvoicesList } from "../lib/get-invoices-list";
import type { InvoiceListItem } from "../../clients/[clientsUid]/types/invoice";
import styles from "./InvoicesList.module.css";

type InvoiceListLoadState = {
  key: string;
  invoices: InvoiceListItem[];
  asOf: number;
  error: string | null;
};

function InvoicesListSkeleton() {
  return (
    <div className={styles.skeleton} role="status">
      <span className="taskly-sr-only">Loading invoices</span>
      <div className={styles.skeletonMetrics}>
        {Array.from({ length: 4 }).map((_, index) => <span key={index} />)}
      </div>
      <div className={styles.skeletonRows}>
        {Array.from({ length: 6 }).map((_, index) => <span key={index} />)}
      </div>
    </div>
  );
}

export function InvoicesListClient() {
  const profile = useAuthstore((state) => state.profile);
  const [loadState, setLoadState] = useState<InvoiceListLoadState | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${profile?.uid ?? "pending"}:${retryCount}`;

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;

    getInvoicesList(profile.uid)
      .then((invoices) => {
        if (cancelled) return;
        setLoadState({ key: requestKey, invoices, asOf: Date.now(), error: null });
      })
      .catch((err) => {
        console.error("[InvoicesListClient] getInvoicesList failed:", err);
        if (cancelled) return;
        setLoadState({
          key: requestKey,
          invoices: [],
          asOf: 0,
          error: "Couldn't load invoices. Please try again.",
        });
      });

    return () => { cancelled = true; };
  }, [profile?.uid, retryCount, requestKey]);

  const current = loadState?.key === requestKey ? loadState : null;
  const loading = current === null;
  const error = current?.error ?? null;
  const invoices = current?.invoices ?? [];
  const asOf = current?.asOf ?? 0;

  return (
    <div className={styles.page}>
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
          <button type="button" className={styles.retryButton} onClick={() => setRetryCount((count) => count + 1)}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <InvoicesSummaryCards invoices={invoices} asOf={asOf} />
          <InvoicesTable invoices={invoices} asOf={asOf} />
        </>
      )}
    </div>
  );
}
