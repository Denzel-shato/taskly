import {
  CheckCircle2,
  FilePlus2,
  FolderPlus,
  MessageSquare,
  PenLine,
  ReceiptText,
  UserPlus,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ActivityType, ClientActivity } from "../types/client";
import { formatRelativeTime } from "../lib/format";

const ACTIVITY_ICON: Record<ActivityType, LucideIcon> = {
  project_created: FolderPlus,
  project_updated: PenLine,
  invoice_created: FilePlus2,
  invoice_paid: ReceiptText,
  task_completed: CheckCircle2,
  comment_added: MessageSquare,
  user_invited: UserPlus,
  client_updated: PenLine,
  payment_received: Wallet,
};

const ACTIVITY_LABEL: Record<ActivityType, string> = {
  project_created: "Project created",
  project_updated: "Project updated",
  invoice_created: "Invoice created",
  invoice_paid: "Invoice paid",
  task_completed: "Task completed",
  comment_added: "Comment added",
  user_invited: "User invited",
  client_updated: "Client information changed",
  payment_received: "Payment received",
};

interface ClientActivityTimelineListProps {
  activity: ClientActivity[];
}

export function ClientActivityTimelineList({
  activity,
}: ClientActivityTimelineListProps) {
  const sorted = [...activity].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  return (
    <ul className="space-y-0">
      {sorted.map((item, index) => {
        const Icon = ACTIVITY_ICON[item.type];
        const isLast = index === sorted.length - 1;
        return (
          <li key={item.uid} className="relative flex gap-3 pb-6 last:pb-0">
            {!isLast && (
              <span
                className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-border"
                aria-hidden="true"
              />
            )}
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
              <Icon
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
            <div className="flex-1 space-y-0.5 pt-1">
              <p className="text-sm text-foreground">
                <span className="font-medium">{ACTIVITY_LABEL[item.type]}</span>
                <span className="text-muted-foreground">
                  {" "}
                  by {item.actor.name}
                </span>
              </p>
              {item.description && (
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {formatRelativeTime(item.createdAt)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
