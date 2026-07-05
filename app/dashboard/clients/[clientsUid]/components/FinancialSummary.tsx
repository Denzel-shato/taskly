// components/clients/FinancialSummary.tsx
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { formatCurrency, formatDate } from "../lib/format";
import type { FinancialSummary as FinancialSummaryType } from "../types/client";

interface FinancialSummaryProps {
  financials: FinancialSummaryType;
}

export function FinancialSummary({ financials }: FinancialSummaryProps) {
  const items: Array<{ label: string; value: string }> = [
    {
      label: "Total Invoiced",
      value: formatCurrency(financials.totalInvoiced, financials.currency),
    },
    {
      label: "Paid",
      value: formatCurrency(financials.totalPaid, financials.currency),
    },
    {
      label: "Outstanding",
      value: formatCurrency(financials.outstanding, financials.currency),
    },
    {
      label: "Average Invoice",
      value: formatCurrency(financials.averageInvoice, financials.currency),
    },
    { label: "Last Payment", value: formatDate(financials.lastPaymentDate) },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-lg font-semibold tracking-tight text-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
