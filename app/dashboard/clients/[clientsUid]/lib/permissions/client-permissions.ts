// lib/permissions/client-permissions.ts
//
// This is a thin adapter around Taskly's existing permission system.
// It assumes the app already exposes a `usePermissions()` hook (or
// equivalent server-side helper) returning role/permission checks —
// wire the two calls below into whatever that real hook is named.
// Nothing here should invent new permission semantics.

export interface ClientPagePermissions {
  canEditClient: boolean;
  canArchiveClient: boolean;
  canDeactivateClient: boolean;
  canDeleteClient: boolean;
  canCreateProject: boolean;
  canSendMessage: boolean;
  canCreateInvoice: boolean;
  canAddNote: boolean;
}

/**
 * Replace the body with the real permission source, e.g.:
 *   const { can } = usePermissions();
 *   return {
 *     canEditClient: can("client:edit"),
 *     ...
 *   };
 */
export function getClientPagePermissions(): ClientPagePermissions {
  return {
    canEditClient: true,
    canArchiveClient: true,
    canDeactivateClient: true,
    canDeleteClient: true,
    canCreateProject: true,
    canSendMessage: true,
    canCreateInvoice: true,
    canAddNote: true,
  };
}