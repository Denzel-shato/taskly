// components/ui/skeleton.tsx
import { cn } from "../../lib/utiils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-sm bg-[var(--taskly-rule)]", className)}
      {...props}
    />
  );
}

export { Skeleton };
