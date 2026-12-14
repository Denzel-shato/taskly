// components/ui/badge.tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utiils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--taskly-focus-ring)] focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-[var(--taskly-ink)] bg-[var(--taskly-ink)] text-[var(--taskly-paper)]",
        secondary: "border-[var(--taskly-rule)] bg-[var(--taskly-plate)] text-[var(--taskly-secondary)]",
        outline: "border-[var(--taskly-rule)] bg-transparent text-[var(--taskly-secondary)]",
        success: "border-transparent bg-success/15 text-success",
        warning: "border-transparent bg-warning/15 text-warning",
        destructive: "border-transparent bg-danger/15 text-danger",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
