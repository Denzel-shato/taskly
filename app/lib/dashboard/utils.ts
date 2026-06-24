type ClassValue = string | number | null | boolean | undefined;

/**
 * Lightweight conditional classnames joiner.
 * Avoids pulling in clsx/tailwind-merge as hard dependencies.
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
