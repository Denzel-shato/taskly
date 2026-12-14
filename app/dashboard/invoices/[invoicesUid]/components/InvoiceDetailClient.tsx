"use client";

// app/dashboard/invoices/[invoicesUid]/components/InvoiceDetailClient.tsx
//
// Mirrors ProjectDetailClient.tsx: wait for profile.uid before fetching,
// cancelled flag against unmount, .then/.catch.

import { useCallback, useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { getInvoiceProfile } from "../lib/get-invoice-profile";
import type { InvoiceProfileData } from "../../../clients/[clientsUid]/types/invoice";
import { Skeleton } from "../../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { InvoiceHeader } from "./InvoiceHeader";
import { InvoiceLineItemsCard } from "./InvoiceLineItemsCard";
import { InvoiceActionsCard } from "./InvoiceActionsCard";

function InvoiceDetailSkeleton() {
  return (
    <div className="taskly-agency-route taskly-agency-invoice-detail mx-auto max-w-[1000px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-64" />
      <Card>
        <CardContent className="space-y-3 pt-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function InvoiceDetailClient({ invoiceUid }: { invoiceUid: string }) {
  const profile = useAuthstore((state) => state.profile);

  const [data, setData] = useState<InvoiceProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(() => {
    if (!profile?.uid) return () => {};
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    getInvoiceProfile(invoiceUid)
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          setNotFound(true);
        } else {
          setData(result);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("[InvoiceDetailClient] getInvoiceProfile failed:", err);
        if (cancelled) return;
        setError("Couldn't load this invoice. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, invoiceUid]);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  if (loading) {
    return <InvoiceDetailSkeleton />;
  }

  if (notFound) {
    return (
      <div className="taskly-agency-route taskly-agency-invoice-detail mx-auto max-w-[1000px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">
          This invoice doesn&apos;t exist, or you don&apos;t have access to it.
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="taskly-agency-route taskly-agency-invoice-detail mx-auto max-w-[1000px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">
          {error ?? "Something went wrong."}
        </p>
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-invoice-detail mx-auto max-w-[1000px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <InvoiceHeader
        invoice={data.invoice}
        client={data.client}
        project={data.project}
      />

      <InvoiceActionsCard
        invoice={data.invoice}
        client={data.client}
        agencyId={profile?.uid ?? ""}
        onUpdated={(patch) =>
          setData((prev) =>
            prev ? { ...prev, invoice: { ...prev.invoice, ...patch } } : prev
          )
        }
      />

      <InvoiceLineItemsCard
        invoice={data.invoice}
        onUpdated={(patch) =>
          setData((prev) =>
            prev ? { ...prev, invoice: { ...prev.invoice, ...patch } } : prev
          )
        }
      />
    </div>
  );
}
