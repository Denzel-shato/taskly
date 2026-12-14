// components/clients/EmptyState.tsx
import type { LucideIcon } from "lucide-react";
import { Button } from "./ui/Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-[var(--taskly-rule)] bg-[var(--taskly-plate)] py-14 text-center">
      <div className="flex h-11 w-11 items-center justify-center border border-[var(--taskly-rule)] bg-[var(--taskly-paper)]">
        <Icon className="h-5 w-5 text-[var(--taskly-secondary)]" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--taskly-ink)]">{title}</p>
        <p className="max-w-sm text-xs leading-relaxed text-[var(--taskly-secondary)]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
