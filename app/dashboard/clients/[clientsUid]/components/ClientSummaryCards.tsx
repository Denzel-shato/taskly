// components/clients/ClientSummaryCards.tsx
import {
  CheckCircle2,
  Clock,
  DollarSign,
  FolderKanban,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency } from "../lib/format";
import type { ClientProfileData } from "../types/client";

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  trend?: { direction: "up" | "down"; label: string };
}

function KpiCard({ icon: Icon, label, value, trend }: KpiCardProps) {
  return (
    <Card className="transition-colors hover:border-foreground/20">
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {trend && (
            <p
              className={
                "inline-flex items-center gap-1 text-xs " +
                (trend.direction === "up" ? "text-success" : "text-danger")
              }
            >
              {trend.direction === "up" ? (
                <TrendingUp className="h-3 w-3" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-3 w-3" aria-hidden="true" />
              )}
              {trend.label}
            </p>
          )}
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--taskly-rule)] bg-[var(--taskly-paper)]">
          <Icon className="h-4.5 w-4.5 text-[var(--taskly-accent)]" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}

interface ClientSummaryCardsProps {
  data: ClientProfileData;
}

export function ClientSummaryCards({ data }: ClientSummaryCardsProps) {
  const { projects, financials, projectProgress } = data;
  const tasksCompleted = projects.filter(
    (p) => p.status === "completed"
  ).length;

  const cards: KpiCardProps[] = [
    {
      icon: FolderKanban,
      label: "Total Projects",
      value: String(projects.length),
    },
    {
      icon: CheckCircle2,
      label: "Completed Projects",
      value: String(projectProgress.completed),
    },
    {
      icon: Clock,
      label: "Active Projects",
      value: String(projectProgress.inProgress),
    },
    {
      icon: DollarSign,
      label: "Revenue Generated",
      value: formatCurrency(financials.totalPaid, financials.currency),
      trend: { direction: "up", label: "vs last quarter" },
    },
    {
      icon: Wallet,
      label: "Outstanding Balance",
      value: formatCurrency(financials.outstanding, financials.currency),
      trend:
        financials.outstanding > 0
          ? { direction: "down", label: "needs attention" }
          : undefined,
    },
    {
      icon: CheckCircle2,
      label: "Tasks Completed",
      value: String(tasksCompleted),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
}
