"use client";

// app/dashboard/projects/[projectsUid]/components/ProjectDetailClient.tsx
//
// Mirrors ProjectsListClient's fetch pattern: wait for profile.uid before
// querying (the auth-timing guard — Firestore reads that fire before the
// auth listener resolves silently return empty/permission-denied
// results), track a `cancelled` flag against unmount, .then/.catch.
//
// UPDATED: added handleSendInvoice, mirroring ClientProfileClient's
// version exactly — same sendInvoiceNotification call, same sender
// shape. Previously a project's invoices could be created here but never
// sent; sending only worked from the client profile page. Kept as one
// function here (rather than lifting into a shared hook) since the two
// call sites differ slightly in what "client" shape they have on hand
// (ClientProfileClient has `client` state directly, this only has
// `data.client` from the fetched bundle).

import { useCallback, useEffect, useState } from "react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { auth } from "../../../../lib/firebase/client";
import { getProjectProfile } from "../../lib/get-project-profile";
import type { ProjectProfileData } from "../../../clients/[clientsUid]/types/project";
import type { Invoice } from "../../../clients/[clientsUid]/types/client";
import { Skeleton } from "../../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Card,
  CardContent,
} from "../../../clients/[clientsUid]/components/ui/Card";
import { ProjectHeader } from "./ProjectHeader";
import { ProjectStatusCard } from "./ProjectStatusCard";
import { ProjectTeamCard } from "./ProjectTeamCard";
import { ProjectCommentsCard } from "./ProjectCommentsCard";
import { ProjectFinancialsCard } from "./ProjectFinancialsCard";
import { computeFinancials } from "../../../clients/[clientsUid]/lib/derive";
import { sendInvoiceNotification } from "../../../clients/[clientsUid]/lib/send-invoice-notifications";

function ProjectDetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="space-y-3 pt-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 pt-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ProjectDetailClient({ projectUid }: { projectUid: string }) {
  const profile = useAuthstore((state) => state.profile);

  const [data, setData] = useState<ProjectProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(() => {
    if (!profile?.uid) return () => {};
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    getProjectProfile(projectUid)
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
        console.error("[ProjectDetailClient] getProjectProfile failed:", err);
        if (cancelled) return;
        setError("Couldn't load this project. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid, projectUid]);

  useEffect(() => {
    const cleanup = load();
    return cleanup;
  }, [load]);

  // Same shape as ClientProfileClient.handleSendInvoice: flip to "sent",
  // generate the PDF, drop it into the client's message thread. Throws
  // on failure so ProjectFinancialsCard's button can catch it and show
  // an inline error instead of silently losing the click.
  //
  // agencyId comes from profile.uid, not data.client — same
  // "agencyId === the signed-in user's uid" convention ProjectFinancialsCard
  // already relies on for CreateInvoiceDialog. ProjectProfileData.client
  // doesn't carry agencyId at all (it's ProjectClientRef: uid/name/company
  // only), so there's nothing to read it from on that object.
  //
  // KNOWN GAP: ProjectClientRef also doesn't carry email/phone/address,
  // which generateInvoicePdf (inside sendInvoiceNotification) needs to
  // print a correct billing header. Passing data.client through as-is
  // means the PDF will render those as blank until ProjectClientRef is
  // widened and getProjectProfile is updated to populate them.
  async function handleSendInvoice(invoice: Invoice) {
    if (!data || !profile?.uid) return;
    const user = auth.currentUser;
    if (!user) {
      throw new Error("You must be signed in to send an invoice.");
    }
    const sender = {
      uid: user.uid,
      name: profile?.fullName || user.email || "Unknown",
      avatarUrl: user.photoURL,
    };
    const updated = await sendInvoiceNotification(
      invoice,
      {
        uid: data.client.uid,
        name: data.client.name,
        company: data.client.company,
        email: data.client.email,
        phone: data.client.phone,
        address: data.client.address,
      },
      profile.uid,
      sender
    );
    setData((prev) => {
      if (!prev) return prev;
      const invoices = prev.invoices.map((inv) =>
        inv.uid === updated.uid ? updated : inv
      );
      return { ...prev, invoices, financials: computeFinancials(invoices) };
    });
  }

  if (loading) {
    return <ProjectDetailSkeleton />;
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">
          This project doesn&apos;t exist, or you don&apos;t have access to it.
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-danger">
          {error ?? "Something went wrong."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <ProjectHeader project={data.project} client={data.client} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ProjectStatusCard
            project={data.project}
            onUpdated={(patch) =>
              setData((prev) =>
                prev
                  ? { ...prev, project: { ...prev.project, ...patch } }
                  : prev
              )
            }
          />
          <ProjectCommentsCard
            projectUid={data.project.uid}
            clientUid={data.client.uid}
            notes={data.notes}
            onNoteAdded={(note) =>
              setData((prev) =>
                prev ? { ...prev, notes: [note, ...prev.notes] } : prev
              )
            }
          />
        </div>

        <div className="space-y-6">
          <ProjectTeamCard
            project={data.project}
            onUpdated={(assignedTeam) =>
              setData((prev) =>
                prev
                  ? { ...prev, project: { ...prev.project, assignedTeam } }
                  : prev
              )
            }
          />
          <ProjectFinancialsCard
            clientUid={data.client.uid}
            projectUid={data.project.uid}
            financials={data.financials}
            invoices={data.invoices}
            onInvoiceCreated={(invoice) =>
              setData((prev) => {
                if (!prev) return prev;
                const invoices = [invoice, ...prev.invoices];
                return {
                  ...prev,
                  invoices,
                  financials: computeFinancials(invoices),
                };
              })
            }
            onSendInvoice={handleSendInvoice}
          />
        </div>
      </div>
    </div>
  );
}
