import type { Timestamp } from 'firebase/firestore';

/** Roles that exist in the system. Only 'staff' and 'customer' can be self-registered. */
export type Role = 'owner' | 'staff' | 'customer';
export type PublicRole = 'staff' | 'customer';
export type AccountStatus = 'pending' | 'active' | 'suspended';
export type MemberStatus = 'pending' | 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  storeId: string;
  accountStatus: AccountStatus;
  /** Unverified, self-declared reference. Never used for access decisions. */
  customerRef?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface StoreDirectoryEntry {
  id: string;
  name: string;
  city: string;
  status: 'active' | 'inactive';
}

export interface Membership {
  uid: string;
  role: Role;
  status: MemberStatus;
  joinedAt: Timestamp;
}

/** The validated, resolved account the app works with. */
export interface ResolvedAccount {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  storeId: string;
  storeName: string;
}

export type AuthErrorKey =
  | 'errInvalidEmail'
  | 'errEmailTaken'
  | 'errInvalidCredentials'
  | 'errWeakPassword'
  | 'errNetwork'
  | 'errTooManyRequests'
  | 'errPermissionDenied'
  | 'errInvalidInvitation'
  | 'errStoreRequired'
  | 'errStoreMismatch'
  | 'errConfigMissing'
  | 'errSessionExpired'
  | 'errAccountPending'
  | 'errAccountSuspended'
  | 'errProfileMissing'
  | 'errRegistrationFailed'
  | 'errUnknownAuth';

export type Result<T> = { ok: true; value: T } | { ok: false; errorKey: AuthErrorKey };