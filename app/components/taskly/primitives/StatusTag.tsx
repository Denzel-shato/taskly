export type TasklyStatus =
  | "draft"
  | "sent"
  | "paid"
  | "overdue"
  | "active"
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";

const labels: Record<TasklyStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
  active: "Active",
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusTag({
  status,
  label,
}: {
  status: TasklyStatus;
  label?: string;
}) {
  return (
    <span className={\`taskly-status-tag taskly-status-tag--\${status}\`}>
      <span className="taskly-status-tag__marker" aria-hidden="true" />
      {label ?? labels[status]}
    </span>
  );
}
