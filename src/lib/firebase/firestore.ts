/**
 * Firestore service layer. Components call these functions instead of using
 * Firestore directly, so collection paths and shapes live in one place.
 *
 * Data model (see firestore.rules):
 *   users/{uid}                              profile (role is set once at creation, never editable)
 *   storeDirectory/{storeId}                 public name/city/status, written by an administrator only
 *   invitations/{code}                       staff invitation, created by a store owner
 *   stores/{storeId}                         store record (administrator-provisioned)
 *   stores/{storeId}/members/{uid}           store membership and role
 *   stores/{storeId}/inventory/{productId}
 *   stores/{storeId}/transactions/{id}       append-only
 *   stores/{storeId}/customers/{uid}         customer ledger (document id = the customer's uid)
 *   stores/{storeId}/repayments/{id}
 *   stores/{storeId}/notifications/{id}
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
  type DocumentData,
  type QueryConstraint,
} from 'firebase/firestore';
import { getDb } from './client';
import type { Membership, StoreDirectoryEntry, UserProfile } from './types';

export const paths = {
  user: (uid: string) => `users/${uid}`,
  storeDirectory: () => 'storeDirectory',
  storeDirectoryEntry: (storeId: string) => `storeDirectory/${storeId}`,
  invitation: (code: string) => `invitations/${code}`,
  member: (storeId: string, uid: string) => `stores/${storeId}/members/${uid}`,
  inventory: (storeId: string) => `stores/${storeId}/inventory`,
  transactions: (storeId: string) => `stores/${storeId}/transactions`,
  customers: (storeId: string) => `stores/${storeId}/customers`,
  repayments: (storeId: string) => `stores/${storeId}/repayments`,
  notifications: (storeId: string) => `stores/${storeId}/notifications`,
} as const;

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(getDb(), paths.user(uid)));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function fetchMembership(storeId: string, uid: string): Promise<Membership | null> {
  const snap = await getDoc(doc(getDb(), paths.member(storeId, uid)));
  return snap.exists() ? (snap.data() as Membership) : null;
}

export async function fetchStoreEntry(storeId: string): Promise<StoreDirectoryEntry | null> {
  const snap = await getDoc(doc(getDb(), paths.storeDirectoryEntry(storeId)));
  return snap.exists() ? ({ ...(snap.data() as Omit<StoreDirectoryEntry, 'id'>), id: snap.id }) : null;
}

export async function listActiveStores(): Promise<StoreDirectoryEntry[]> {
  const snap = await getDocs(
    query(collection(getDb(), paths.storeDirectory()), where('status', '==', 'active'), limit(100))
  );
  return snap.docs.map((d) => ({ ...(d.data() as Omit<StoreDirectoryEntry, 'id'>), id: d.id }));
}

/** An invitation can only be read by its exact code; the collection cannot be listed. */
export async function fetchInvitation(
  code: string
): Promise<{ storeId: string; role: string; status: string } | null> {
  const snap = await getDoc(doc(getDb(), paths.invitation(code)));
  return snap.exists() ? (snap.data() as { storeId: string; role: string; status: string }) : null;
}

/** Generic typed list helper for store-scoped collections (not yet wired to the dashboards). */
export async function listStoreCollection<T = DocumentData>(
  path: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> {
  const snap = await getDocs(query(collection(getDb(), path), ...constraints));
  return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }) as T);
}

export const storeQueries = {
  recentTransactions: (storeId: string, n = 20) =>
    listStoreCollection(paths.transactions(storeId), orderBy('createdAt', 'desc'), limit(n)),
  inventory: (storeId: string) => listStoreCollection(paths.inventory(storeId), orderBy('name')),
  /** For a signed-in customer: only their own purchases (rules enforce the same filter). */
  myTransactions: (storeId: string, uid: string, n = 50) =>
    listStoreCollection(
      paths.transactions(storeId),
      where('customerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(n)
    ),
  myRepayments: (storeId: string, uid: string, n = 50) =>
    listStoreCollection(
      paths.repayments(storeId),
      where('customerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(n)
    ),
};