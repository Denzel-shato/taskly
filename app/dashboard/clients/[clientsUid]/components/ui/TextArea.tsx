// components/ui/textarea.tsx
import * as React from "react";
import { cn } from "../../lib/utiils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[88px] w-full rounded-sm border border-[var(--taskly-rule)] bg-[var(--taskly-paper)] px-3 py-2 text-sm text-[var(--taskly-ink)] shadow-none transition-colors placeholder:text-[var(--taskly-secondary)] hover:border-[var(--taskly-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--taskly-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--taskly-paper)] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export { Textarea };
