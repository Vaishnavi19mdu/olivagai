/**
 * Role helpers. Identity and role come from Firebase (profile + store membership,
 * enforced by firestore.rules). These helpers only decide what the UI shows; the
 * database is the real gatekeeper.
 */

export type AppRole = 'owner' | 'staff' | 'customer';
export type SelfServiceRole = 'staff' | 'customer';

export const ALL_ROLES: readonly AppRole[] = ['owner', 'staff', 'customer'];

export function isSelfServiceRole(value: unknown): value is SelfServiceRole {
  return value === 'staff' || value === 'customer';
}

/** Workspaces an account may open. No session means none: sign in first. */
export function allowedRolesFor(account: { role?: AppRole } | null | undefined): readonly AppRole[] {
  if (!account) return [];
  if (account.role === 'owner') return ALL_ROLES; // owners may preview staff/customer views
  if (account.role === 'staff') return ['staff'];
  if (account.role === 'customer') return ['customer'];
  return [];
}

export function canAccessRole(account: { role?: AppRole } | null | undefined, role: AppRole): boolean {
  return allowedRolesFor(account).includes(role);
}

/** Where a signed-in account should land. Owner keeps the existing role picker. */
export function postLoginRoute(role: AppRole | undefined): string {
  return role === 'staff' || role === 'customer' ? '/dashboard' : '/roles';
}