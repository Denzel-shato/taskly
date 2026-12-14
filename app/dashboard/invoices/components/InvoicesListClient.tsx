"use client";

// app/dashboard/invoices/components/InvoicesListClient.tsx
//
// Mirrors ProjectsListClient.tsx: wait for profile.uid before querying
// (the auth-timing guard), track a `cancelled` flag against unmount,
// .then/.catch rather than async/await + try/catch.

import { useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { InvoicesSummaryCards } from "./InvoicesSummaryCards";
import { InvoicesTable } from "./InvoicesTable";
import { getInvoicesList } from "../lib/get-invoices-list";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../clients/[clientsUid]/components/ui/Card";
import type { InvoiceListItem } from "../../clients/[clientsUid]/types/invoice";

function InvoicesListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="space-y-2 pt-6">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-12" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="space-y-3 pt-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function InvoicesListClient() {
  const profile = useAuthstore((state) => state.profile);

  const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);

    getInvoicesList(profile.uid)
      .then((result) => {
        if (cancelled) return;
        setInvoices(result);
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
  }, [profile?.uid]);

  if (loading) {
    return (
      <div className="taskly-agency-route taskly-agency-invoices mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="taskly-agency-list-header">
          <div>
            <p className="taskly-eyebrow">Finance</p>
            <h1>Invoices</h1>
            <p>Prepare, send and track the invoices connected to your client work.</p>
          </div>
        </header>
        <InvoicesListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="taskly-agency-route taskly-agency-invoices mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="taskly-agency-route taskly-agency-invoices mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="taskly-agency-list-header">
        <div>
          <p className="taskly-eyebrow">Finance</p>
          <h1>Invoices</h1>
          <p>Prepare, send and track the invoices connected to your client work.</p>
        </div>
      </header>
      <InvoicesSummaryCards invoices={invoices} />
      <InvoicesTable invoices={invoices} />
    </div>
  );
}
