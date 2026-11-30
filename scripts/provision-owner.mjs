// Trusted, server-side owner provisioning (Firebase Admin SDK). NOT part of the web app bundle.
//
// Run from your own machine or a secure CI job, never in the browser:
//   npm i -D firebase-admin
//   export GOOGLE_APPLICATION_CREDENTIALS=/secure/path/service-account.json   # never commit this file
//   node scripts/provision-owner.mjs --email owner@example.com --name "Full Name" --phone "+91..." \
//        --storeId kaveri --storeName "Kaveri Provision Store" --city Chennai
//
// Creates (or reuses) the Auth user, the store, the public directory entry, the owner membership and
// the owner profile. Admin SDK writes bypass firestore.rules, which is why only this script can do it.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { parseArgs } from 'node:util';

const { values: a } = parseArgs({ options: {
  email: { type: 'string' }, name: { type: 'string' }, phone: { type: 'string', default: '' },
  storeId: { type: 'string' }, storeName: { type: 'string' }, city: { type: 'string', default: '' },
  address: { type: 'string', default: '' },
}});
for (const k of ['email', 'name', 'storeId', 'storeName']) if (!a[k]) { console.error(`Missing --${k}`); process.exit(1); }

initializeApp({ credential: applicationDefault() });
const auth = getAuth(), db = getFirestore();

let user;
try { user = await auth.getUserByEmail(a.email); }
catch { user = await auth.createUser({ email: a.email, displayName: a.name }); 
        console.log('Auth user created. Send them a password-reset link so they can set a password.'); }

const batch = db.batch();
batch.set(db.doc(`storeDirectory/${a.storeId}`), { name: a.storeName, city: a.city, status: 'active' });
batch.set(db.doc(`stores/${a.storeId}`), { name: a.storeName, address: a.address, city: a.city, ownerUid: user.uid, status: 'active', createdAt: FieldValue.serverTimestamp() });
batch.set(db.doc(`stores/${a.storeId}/members/${user.uid}`), { uid: user.uid, role: 'owner', status: 'active', joinedAt: FieldValue.serverTimestamp() });
batch.set(db.doc(`users/${user.uid}`), { uid: user.uid, fullName: a.name, email: a.email.toLowerCase(), phone: a.phone, role: 'owner', storeId: a.storeId, accountStatus: 'active', createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
await batch.commit();
console.log(`Owner provisioned for store "${a.storeId}" (uid ${user.uid}).`);