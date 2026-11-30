/**
 * Firebase web configuration, read from NEXT_PUBLIC_* environment variables.
 *
 * Next.js only inlines NEXT_PUBLIC_ variables that are referenced literally
 * (process.env.NEXT_PUBLIC_X), so each one is spelled out below rather than
 * looked up dynamically.
 *
 * These values identify the project; they are not secrets. Access is
 * protected by Firebase Authentication and firestore.rules. Never put Admin
 * SDK / service-account credentials in a NEXT_PUBLIC_ variable.
 */

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const RAW = {
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
} as const;

export class FirebaseConfigError extends Error {
  readonly missing: string[];
  constructor(missing: string[]) {
    super(
      `Firebase is not configured. Missing environment variable(s): ${missing.join(', ')}. ` +
        'Add them to .env.local in the project root and restart the dev server ' +
        '(Next.js reads .env.local only at startup).'
    );
    this.name = 'FirebaseConfigError';
    this.missing = missing;
  }
}

export function getMissingFirebaseEnv(): string[] {
  return Object.entries(RAW)
    .filter(([, value]) => !value || !value.trim())
    .map(([name]) => name);
}

export function getFirebaseConfig(): FirebaseWebConfig {
  const missing = getMissingFirebaseEnv();
  if (missing.length > 0) throw new FirebaseConfigError(missing);
  return {
    apiKey: RAW.NEXT_PUBLIC_FIREBASE_API_KEY!.trim(),
    authDomain: RAW.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!.trim(),
    projectId: RAW.NEXT_PUBLIC_FIREBASE_PROJECT_ID!.trim(),
    storageBucket: RAW.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!.trim(),
    messagingSenderId: RAW.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!.trim(),
    appId: RAW.NEXT_PUBLIC_FIREBASE_APP_ID!.trim(),
  };
}

export function isFirebaseConfigured(): boolean {
  return getMissingFirebaseEnv().length === 0;
}