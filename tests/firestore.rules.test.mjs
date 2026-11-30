// Run with the Firestore emulator:
//   npx firebase emulators:exec --only firestore --project demo-olivagai "node --test tests/"
import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, writeBatch, collection, getDocs, query, where } from 'firebase/firestore';

let env;
const S = 'store1';
const INVITE = 'invite-code-0123456789abcdef';

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-olivagai',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(async () => env.cleanup());

// Trusted server-side seed (what the Admin SDK would do).
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, `storeDirectory/${S}`), { name: 'Kaveri Provision Store', city: 'Chennai', status: 'active' });
    await setDoc(doc(db, `stores/${S}`), { name: 'Kaveri', address: 'x', city: 'Chennai', ownerUid: 'owner1', status: 'active' });
    await setDoc(doc(db, `stores/${S}/members/owner1`), { uid: 'owner1', role: 'owner', status: 'active' });
    await setDoc(doc(db, `stores/${S}/members/staff1`), { uid: 'staff1', role: 'staff', status: 'active' });
    await setDoc(doc(db, `stores/${S}/members/cust1`), { uid: 'cust1', role: 'customer', status: 'active' });
    await setDoc(doc(db, `stores/${S}/members/cust2`), { uid: 'cust2', role: 'customer', status: 'active' });
    await setDoc(doc(db, `invitations/${INVITE}`), { storeId: S, role: 'staff', status: 'active' });
    await setDoc(doc(db, `stores/${S}/analytics/weekly`), { revenue: 1 });
    await setDoc(doc(db, `stores/${S}/inventory/p1`), { name: 'Rice', quantity: 10, reorderLevel: 5, unitPrice: 60 });
    await setDoc(doc(db, `stores/${S}/transactions/t1`), { customerId: 'cust1', total: 100 });
    await setDoc(doc(db, `stores/${S}/transactions/t2`), { customerId: 'cust2', total: 200 });
    await setDoc(doc(db, `stores/${S}/customers/cust1`), { name: 'A', outstandingBalance: 0, loyaltyPoints: 0 });
    await setDoc(doc(db, `stores/${S}/customers/cust2`), { name: 'B', outstandingBalance: 0, loyaltyPoints: 0 });
    await setDoc(doc(db, 'users/staff1'), { uid: 'staff1', role: 'staff', storeId: S, accountStatus: 'active' });
  });
});

const as = (uid, token = {}) => env.authenticatedContext(uid, { email: `${uid}@x.in`, ...token }).firestore();
const unauth = () => env.unauthenticatedContext().firestore();

function profile(uid, role, extra = {}) {
  return {
    uid, fullName: 'N', email: `${uid}@x.in`, phone: '9876543210', role, storeId: S,
    accountStatus: role === 'staff' ? 'pending' : 'active',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra,
  };
}
async function register(db, uid, role, memberExtra = {}) {
  const b = writeBatch(db);
  b.set(doc(db, `users/${uid}`), profile(uid, role));
  b.set(doc(db, `stores/${S}/members/${uid}`), {
    uid, role, status: role === 'staff' ? 'pending' : 'active', joinedAt: serverTimestamp(), ...memberExtra,
  });
  return b.commit();
}

test('unauthenticated users cannot read private data', async () => {
  const db = unauth();
  await assertFails(getDoc(doc(db, `stores/${S}/inventory/p1`)));
  await assertFails(getDoc(doc(db, `stores/${S}`)));
  await assertFails(getDoc(doc(db, 'users/staff1')));
});

test('store directory is public, but nothing else is', async () => {
  await assertSucceeds(getDoc(doc(unauth(), `storeDirectory/${S}`)));
  await assertFails(getDoc(doc(unauth(), `invitations/${INVITE}`)));
});

test('valid customer self-registration succeeds', async () => {
  await assertSucceeds(register(as('newcust'), 'newcust', 'customer'));
});

test('staff self-registration needs a valid invitation and is created pending', async () => {
  await assertSucceeds(register(as('newstaff'), 'newstaff', 'staff', { invitationCode: INVITE }));
  await assertFails(register(as('newstaff2'), 'newstaff2', 'staff', { invitationCode: 'invite-does-not-exist-000' }));
  await assertFails(register(as('newstaff3'), 'newstaff3', 'staff')); // no invitation
});

test('public signup cannot create an owner (profile or membership)', async () => {
  await assertFails(register(as('evil'), 'evil', 'owner'));
  await assertFails(setDoc(doc(as('evil2'), `stores/${S}/members/evil2`), { uid: 'evil2', role: 'owner', status: 'active', joinedAt: serverTimestamp() }));
});

test('staff cannot self-activate or pre-activate on signup', async () => {
  await assertFails(register(as('s9'), 's9', 'staff', { invitationCode: INVITE, status: 'active' }));
  await assertFails(updateDoc(doc(as('staff1'), `stores/${S}/members/staff1`), { status: 'active', role: 'owner' }));
});

test('users cannot change their own role or store', async () => {
  await assertFails(updateDoc(doc(as('staff1'), 'users/staff1'), { role: 'owner', updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as('staff1'), 'users/staff1'), { storeId: 'other', updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(as('staff1'), 'users/staff1'), { fullName: 'New', updatedAt: serverTimestamp() }));
});

test('staff can read operational data but not owner analytics', async () => {
  const db = as('staff1');
  await assertSucceeds(getDoc(doc(db, `stores/${S}/inventory/p1`)));
  await assertFails(getDoc(doc(db, `stores/${S}/analytics/weekly`)));
});

test('owner can read analytics; staff cannot approve staff', async () => {
  await assertSucceeds(getDoc(doc(as('owner1'), `stores/${S}/analytics/weekly`)));
  await assertFails(updateDoc(doc(as('staff1'), `stores/${S}/members/staff1`), { status: 'suspended' }));
  await assertSucceeds(updateDoc(doc(as('owner1'), `stores/${S}/members/staff1`), { status: 'suspended' }));
});

test('customers can read only their own records', async () => {
  const db = as('cust1');
  await assertSucceeds(getDoc(doc(db, `stores/${S}/transactions/t1`)));
  await assertFails(getDoc(doc(db, `stores/${S}/transactions/t2`)));
  await assertSucceeds(getDoc(doc(db, `stores/${S}/customers/cust1`)));
  await assertFails(getDoc(doc(db, `stores/${S}/customers/cust2`)));
  await assertSucceeds(getDocs(query(collection(db, `stores/${S}/transactions`), where('customerId', '==', 'cust1'))));
  await assertFails(getDocs(collection(db, `stores/${S}/transactions`))); // unfiltered list
  await assertFails(getDoc(doc(db, `stores/${S}/inventory/p1`)));
  await assertFails(getDoc(doc(db, `stores/${S}/analytics/weekly`)));
});

test('transactions are append-only and cannot be forged for another staff member', async () => {
  const db = as('staff1');
  const base = { customerId: 'cust1', items: [{ n: 'rice' }], subtotal: 10, tax: 1, total: 11, createdAt: serverTimestamp() };
  await assertSucceeds(setDoc(doc(db, `stores/${S}/transactions/t3`), { ...base, staffUid: 'staff1' }));
  await assertFails(setDoc(doc(db, `stores/${S}/transactions/t4`), { ...base, staffUid: 'owner1' }));
  await assertFails(updateDoc(doc(db, `stores/${S}/transactions/t3`), { total: 1 }));
});

test('clients cannot write the store directory or stores', async () => {
  await assertFails(setDoc(doc(as('owner1'), `storeDirectory/new`), { name: 'x', city: 'y', status: 'active' }));
  await assertFails(setDoc(doc(as('owner1'), `stores/newstore`), { name: 'x' }));
});