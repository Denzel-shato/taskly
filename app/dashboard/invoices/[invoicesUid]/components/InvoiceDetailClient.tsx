"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getInvoiceProfile } from "../lib/get-invoice-profile";
import type { InvoiceProfileData } from "../../../clients/[clientsUid]/types/invoice";
import { InvoiceHeader } from "./InvoiceHeader";
import { InvoiceLineItemsCard } from "./InvoiceLineItemsCard";
import { InvoiceActionsCard } from "./InvoiceActionsCard";
import styles from "./InvoiceDetail.module.css";

function InvoiceDetailSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Loading invoice">
      <div className={styles.skeletonBreadcrumb} />
      <div className={styles.skeletonHeading}><span /><span /></div>
      <div className={styles.skeletonMeta}><span /><span /><span /></div>
      <div className={styles.skeletonActions} />
      <div className={styles.skeletonDocument}><span /><span /><span /><span /><span /></div>
    </div>
  );
}

export function InvoiceDetailClient({ invoiceUid }: { invoiceUid: string }) {
  const profile = useAuthstore((state) => state.profile);
  const [data, setData] = useState<InvoiceProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const load = useCallback(() => {
    if (!profile?.uid) return () => undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);
    setData(null);
    getInvoiceProfile(invoiceUid)
      .then((result) => {
        if (cancelled) return;
        if (!result) setNotFound(true);
        else setData(result);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[InvoiceDetailClient] getInvoiceProfile failed:", err);
        if (cancelled) return;
        setError("Couldn't load this invoice. Please try again.");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [profile?.uid, invoiceUid, retryCount]);

  useEffect(() => load(), [load]);

  if (loading) return <InvoiceDetailSkeleton />;
  if (notFound) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState}>
          <p className={styles.eyebrow}>Invoice unavailable</p>
          <h1>This invoice can’t be found</h1>
          <p>It may have been removed, or you may not have access to it.</p>
          <Link href="/dashboard/invoices" className={styles.backLink}>Back to invoices</Link>
        </div>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className={styles.page}>
        <div className={styles.errorState} role="alert">
          <p>{error ?? "Something went wrong while loading this invoice."}</p>
          <button type="button" className={styles.secondaryButton} onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <InvoiceHeader invoice={data.invoice} client={data.client} />
      <InvoiceActionsCard
        invoice={data.invoice}
        client={data.client}
        agencyId={profile?.uid ?? ""}
        onUpdated={(patch) => setData((previous) =>
          previous ? { ...previous, invoice: { ...previous.invoice, ...patch } } : previous
        )}
      />
      <InvoiceLineItemsCard
        key={data.invoice.uid}
        invoice={data.invoice}
        client={data.client}
        project={data.project}
        onUpdated={(patch) => setData((previous) =>
          previous ? { ...previous, invoice: { ...previous.invoice, ...patch } } : previous
        )}
      />
    </div>
  );
}
