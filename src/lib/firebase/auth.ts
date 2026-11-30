/**
 * Authentication service (Firebase Authentication + Firestore profile).
 * Passwords are handled only by Firebase Authentication; they are never
 * written to Firestore, localStorage or logs.
 *
 * Trust model: the client asks for an account; firestore.rules decide what is
 * allowed. The client can only ever create 'staff' (pending) or 'customer'
 * profiles. Owner and administrator access is granted server-side.
 */
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';
import { FirebaseConfigError } from './config';
import { getDb, getFirebaseAuth } from './client';
import {
  fetchInvitation,
  fetchMembership,
  fetchStoreEntry,
  fetchUserProfile,
  paths,
} from './firestore';
import type { AuthErrorKey, PublicRole, ResolvedAccount, Result } from './types';

// While registration is in flight the new Auth user exists before its profile
// does. The session listener must not treat that gap as a broken account.
let registrationsInFlight = 0;
export const isRegistrationInFlight = () => registrationsInFlight > 0;

export function mapFirebaseError(err: unknown): AuthErrorKey {
  if (err instanceof FirebaseConfigError) return 'errConfigMissing';
  const code = err instanceof FirebaseError ? err.code : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'errEmailTaken';
    case 'auth/invalid-email':
      return 'errInvalidEmail';
    case 'auth/weak-password':
      return 'errWeakPassword';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'errInvalidCredentials';
    case 'auth/too-many-requests':
      return 'errTooManyRequests';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'errNetwork';
    case 'auth/user-token-expired':
    case 'auth/requires-recent-login':
      return 'errSessionExpired';
    case 'permission-denied':
      return 'errPermissionDenied';
    default:
      return 'errUnknownAuth';
  }
}

/** At least 8 characters with a letter and a number. Firebase enforces its own minimum as well. */
export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

/**
 * Load and validate the signed-in user's profile and store membership.
 * Fails closed: a user without an active profile AND an active membership
 * gets no account, so no dashboard.
 */
export async function resolveAccount(uid: string): Promise<Result<ResolvedAccount>> {
  try {
    const profile = await fetchUserProfile(uid);
    if (!profile) return { ok: false, errorKey: 'errProfileMissing' };
    if (profile.accountStatus === 'suspended') return { ok: false, errorKey: 'errAccountSuspended' };

    const membership = await fetchMembership(profile.storeId, uid);
    if (!membership || membership.status === 'pending' || profile.accountStatus === 'pending') {
      return { ok: false, errorKey: 'errAccountPending' };
    }
    if (membership.status !== 'active') return { ok: false, errorKey: 'errAccountSuspended' };
    // The membership record is the source of truth for the role.
    if (membership.role !== profile.role) return { ok: false, errorKey: 'errPermissionDenied' };

    const store = await fetchStoreEntry(profile.storeId);
    return {
      ok: true,
      value: {
        uid,
        email: profile.email,
        fullName: profile.fullName,
        phone: profile.phone,
        role: membership.role,
        storeId: profile.storeId,
        storeName: store?.name ?? '',
      },
    };
  } catch (err) {
    return { ok: false, errorKey: mapFirebaseError(err) };
  }
}

export interface RegisterInput {
  role: PublicRole;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  /** Staff: required invitation code. */
  invitationCode?: string;
  /** Staff: optional cross-check against the invited store's name. */
  storeNameCheck?: string;
  /** Customer: the chosen store's id, from the validated store directory. */
  storeId?: string;
  /** Customer: optional, self-declared, never used for access. */
  customerRef?: string;
}

export interface RegisterOutcome {
  role: PublicRole;
  /** 'pending' for staff awaiting owner approval, 'active' for customers. */
  status: 'pending' | 'active';
  storeName: string;
}

export async function registerAccount(input: RegisterInput): Promise<Result<RegisterOutcome>> {
  let created: User | null = null;
  registrationsInFlight += 1;
  try {
    const auth = getFirebaseAuth();
    const email = input.email.trim().toLowerCase();
    const cred = await createUserWithEmailAndPassword(auth, email, input.password);
    created = cred.user;
    const uid = created.uid;

    // Resolve the store from a validated source (never from free text).
    let storeId: string;
    let invitationCode: string | undefined;
    if (input.role === 'staff') {
      invitationCode = input.invitationCode?.trim();
      if (!invitationCode) throw new RegistrationRejected('errInvalidInvitation');
      const invite = await fetchInvitation(invitationCode);
      if (!invite || invite.status !== 'active' || invite.role !== 'staff') {
        throw new RegistrationRejected('errInvalidInvitation');
      }
      storeId = invite.storeId;
    } else {
      if (!input.storeId) throw new RegistrationRejected('errStoreRequired');
      storeId = input.storeId;
    }

    const store = await fetchStoreEntry(storeId);
    if (!store || store.status !== 'active') {
      throw new RegistrationRejected(input.role === 'staff' ? 'errInvalidInvitation' : 'errStoreRequired');
    }
    if (
      input.role === 'staff' &&
      input.storeNameCheck?.trim() &&
      input.storeNameCheck.trim().toLowerCase() !== store.name.trim().toLowerCase()
    ) {
      throw new RegistrationRejected('errStoreMismatch');
    }

    const status = input.role === 'staff' ? 'pending' : 'active';
    const batch = writeBatch(getDb());
    batch.set(doc(getDb(), paths.user(uid)), {
      uid,
      fullName: input.fullName.trim(),
      email,
      phone: input.phone.trim(),
      role: input.role,
      storeId,
      accountStatus: status,
      ...(input.role === 'customer' && input.customerRef?.trim()
        ? { customerRef: input.customerRef.trim() }
        : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(getDb(), paths.member(storeId, uid)), {
      uid,
      role: input.role,
      status,
      joinedAt: serverTimestamp(),
      ...(invitationCode ? { invitationCode } : {}),
    });
    await batch.commit();

    // Registration never signs the user into a workspace; they log in afterwards.
    await signOut(auth);
    return { ok: true, value: { role: input.role, status, storeName: store.name } };
  } catch (err) {
    // Roll back the half-created Auth user so the email is not left stuck.
    if (created) {
      try {
        await deleteUser(created);
      } catch {
        try {
          await signOut(getFirebaseAuth());
        } catch {
          /* nothing more to do */
        }
      }
    }
    if (err instanceof RegistrationRejected) return { ok: false, errorKey: err.key };
    const key = mapFirebaseError(err);
    return { ok: false, errorKey: key === 'errUnknownAuth' ? 'errRegistrationFailed' : key };
  } finally {
    registrationsInFlight -= 1;
  }
}

class RegistrationRejected extends Error {
  constructor(readonly key: AuthErrorKey) {
    super(key);
  }
}

export async function loginWithEmail(email: string, password: string): Promise<Result<ResolvedAccount>> {
  try {
    const auth = getFirebaseAuth();
    const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    const resolved = await resolveAccount(cred.user.uid);
    if (!resolved.ok) {
      await signOut(auth); // never leave a session open for an account that cannot enter
    }
    return resolved;
  } catch (err) {
    return { ok: false, errorKey: mapFirebaseError(err) };
  }
}

export async function logout(): Promise<void> {
  try {
    await signOut(getFirebaseAuth());
  } catch {
    // Signing out locally should never block the UI.
  }
}

export async function sendPasswordReset(email: string): Promise<Result<true>> {
  try {
    await sendPasswordResetEmail(getFirebaseAuth(), email.trim().toLowerCase());
    return { ok: true, value: true };
  } catch (err) {
    const key = mapFirebaseError(err);
    // Do not reveal whether an email has an account.
    if (key === 'errInvalidCredentials') return { ok: true, value: true };
    return { ok: false, errorKey: key };
  }
}

export function watchAuthState(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(getFirebaseAuth(), cb);
}