import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, setPersistence, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseConfig, isFirebaseConfigured } from './config';

export { isFirebaseConfigured };

/** Singleton: repeated imports and Next.js hot reloads reuse one app instance. */
export function getFirebaseApp(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(getFirebaseConfig());
}

let persistenceSet = false;

export function getFirebaseAuth(): Auth {
  const auth = getAuth(getFirebaseApp());
  if (typeof window !== 'undefined' && !persistenceSet) {
    persistenceSet = true;
    // Keep the user signed in across refreshes and browser restarts.
    setPersistence(auth, browserLocalPersistence).catch(() => {
      persistenceSet = false;
    });
  }
  return auth;
}

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp());
}