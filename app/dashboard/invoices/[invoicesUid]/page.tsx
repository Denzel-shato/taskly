// app/dashboard/invoices/[invoicesUid]/page.tsx
import { InvoiceDetailClient } from "./components/InvoiceDetailClient";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoicesUid: string }>;
}) {
  const { invoicesUid } = await params;
  return <InvoiceDetailClient invoiceUid={invoicesUid} />;
}