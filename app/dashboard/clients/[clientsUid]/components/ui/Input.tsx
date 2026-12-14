// components/ui/input.tsx
import * as React from "react";
import { cn } from "../../lib/utiils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-sm border border-[var(--taskly-rule)] bg-[var(--taskly-paper)] px-3 py-2 text-sm text-[var(--taskly-ink)] shadow-none transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--taskly-secondary)] hover:border-[var(--taskly-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--taskly-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--taskly-paper)] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
