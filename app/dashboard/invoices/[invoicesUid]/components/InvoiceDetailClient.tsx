"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getInvoiceProfile } from "../lib/get-invoice-profile";
import type { InvoiceProfileData } from "../../../clients/[clientsUid]/types/invoice";
import { InvoiceHeader } from "./InvoiceHeader";
import { InvoiceLineItemsCard } from "./InvoiceLineItemsCard";
import { InvoiceActionsCard } from "./InvoiceActionsCard";
import styles from "./InvoiceDetail.module.css";

type InvoiceDetailLoadState = {
  key: string;
  data: InvoiceProfileData | null;
  error: string | null;
  notFound: boolean;
};

function InvoiceDetailSkeleton() {
  return (
    <div className={styles.page} role="status" aria-busy="true" aria-label="Loading invoice">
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
  const [loadState, setLoadState] = useState<InvoiceDetailLoadState | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${profile?.uid ?? "pending"}:${invoiceUid}:${retryCount}`;

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;

    getInvoiceProfile(invoiceUid)
      .then((data) => {
        if (cancelled) return;
        setLoadState({ key: requestKey, data, error: null, notFound: !data });
      })
      .catch((err) => {
        console.error("[InvoiceDetailClient] getInvoiceProfile failed:", err);
        if (cancelled) return;
        setLoadState({
          key: requestKey,
          data: null,
          error: "Couldn't load this invoice. Please try again.",
          notFound: false,
        });
      });

    return () => { cancelled = true; };
  }, [profile?.uid, invoiceUid, retryCount, requestKey]);

  const current = loadState?.key === requestKey ? loadState : null;
  if (!current) return <InvoiceDetailSkeleton />;

  if (current.notFound) {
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

  if (current.error || !current.data) {
    return (
      <div className={styles.page}>
        <div className={styles.errorState}>
          <p role="alert">{current.error ?? "Something went wrong while loading this invoice."}</p>
          <button type="button" className={styles.secondaryButton} onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
        </div>
      </div>
    );
  }

  const data = current.data;
  return (
    <div className={styles.page}>
      <InvoiceHeader invoice={data.invoice} client={data.client} />
      <InvoiceActionsCard
        invoice={data.invoice}
        client={data.client}
        agencyId={profile?.uid ?? ""}
        onUpdated={(patch) => setLoadState((previous) =>
          previous?.key === requestKey && previous.data
            ? { ...previous, data: { ...previous.data, invoice: { ...previous.data.invoice, ...patch } } }
            : previous
        )}
      />
      <InvoiceLineItemsCard
        key={data.invoice.uid}
        invoice={data.invoice}
        client={data.client}
        project={data.project}
        onUpdated={(patch) => setLoadState((previous) =>
          previous?.key === requestKey && previous.data
            ? { ...previous, data: { ...previous.data, invoice: { ...previous.data.invoice, ...patch } } }
            : previous
        )}
      />
    </div>
  );
}
