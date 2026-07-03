import type { Timestamp } from "firebase/firestore";

/** Derive up-to-2-letter initials from a client's name. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Format a Firestore Timestamp as e.g. "Jan 12, 2024". Null (pending server write) reads as "Just now". */
export function formatDate(timestamp: Timestamp | null | undefined): string {
  if (!timestamp) return "Just now";
  return timestamp.toDate().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}