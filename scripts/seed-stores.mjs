// DEMO SEED: 2 stores, 2 owners, 3 staff, 7 customers (+ inventory, sales, repayments).
// Needs NO key file. It signs up each demo user through Firebase Auth and writes the data while
// signed in as that user, so it only works while firestore.dev.rules is published (demo mode).
//
//   node --env-file=.env.local scripts/seed-demo.mjs --dry-run   # preview, nothing written
//   node --env-file=.env.local scripts/seed-demo.mjs             # seed (needs Node 20.6+)
//
// Safe to re-run: existing accounts are signed in instead of re-created and documents use fixed ids.
// These are FAKE demo accounts. Do not use "Forgot password" on them: the addresses are plain
// gmail.com addresses and a reset email would go to whoever really owns them.
import { initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getFirestore, setDoc, Timestamp, writeBatch } from 'firebase/firestore';

const DRY = process.argv.includes('--dry-run');
const PASSWORD = 'OliDemo2026'; // demo only; same for every demo account

const STORES = [
  { id: 'lotus-provision', name: 'Lotus Provision', city: 'Chennai', address: 'T. Nagar',
    owner: { name: 'Lakshmi Narayanan', email: 'olivagai.lotus.owner@gmail.com', phone: '9840011001' },
    staff: [
      { name: 'Kavitha Raman', email: 'olivagai.lotus.staff1@gmail.com', phone: '9840021001' },
      { name: 'Murugan Selvam', email: 'olivagai.lotus.staff2@gmail.com', phone: '9840021002' },
    ],
    customers: [
      { name: 'Ravi Kumar', email: 'olivagai.lotus.cust1@gmail.com', phone: '9840031001', owed: 400, points: 120 },
      { name: 'Meenakshi Sundaram', email: 'olivagai.lotus.cust2@gmail.com', phone: '9840031002', owed: 0, points: 260 },
      { name: 'Anbu Selvan', email: 'olivagai.lotus.cust3@gmail.com', phone: '9840031003', owed: 1250, points: 75 },
      { name: 'Lakshmi Priya', email: 'olivagai.lotus.cust4@gmail.com', phone: '9840031004', owed: 150, points: 310 },
    ] },
  { id: 'kaveri-provision', name: 'Kaveri Provision Store', city: 'Chennai', address: 'Mylapore',
    owner: { name: 'Sundararajan Iyer', email: 'olivagai.kaveri.owner@gmail.com', phone: '9840012002' },
    staff: [
      { name: 'Priya Devi', email: 'olivagai.kaveri.staff1@gmail.com', phone: '9840022001' },
    ],
    customers: [
      { name: 'Karthik Raja', email: 'olivagai.kaveri.cust1@gmail.com', phone: '9840032001', owed: 820, points: 190 },
      { name: 'Divya Bharathi', email: 'olivagai.kaveri.cust2@gmail.com', phone: '9840032002', owed: 0, points: 45 },
      { name: 'Senthil Nathan', email: 'olivagai.kaveri.cust3@gmail.com', phone: '9840032003', owed: 300, points: 220 },
    ] },
];

const INVENTORY = [
  { id: 'rice-ponni-25kg', name: 'Ponni Rice (25kg)', category: 'Grains & Staples', sku: 'GR-001', quantity: 40, reorderLevel: 10, unitPrice: 1450 },
  { id: 'aavin-milk-500ml', name: 'Aavin Full Cream Milk (500ml)', category: 'Dairy & Beverages', sku: 'DB-001', quantity: 7, reorderLevel: 15, unitPrice: 30 },
  { id: 'sunflower-oil-1l', name: 'Sunflower Oil (1L)', category: 'Oils & Cooking', sku: 'OC-001', quantity: 35, reorderLevel: 10, unitPrice: 145 },
  { id: 'toor-dal-1kg', name: 'Toor Dal (1kg)', category: 'Grains & Staples', sku: 'GR-002', quantity: 25, reorderLevel: 8, unitPrice: 160 },
];

const daysAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 86400000));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

if (DRY) {
  const all = STORES.flatMap((s) => [s.owner, ...s.staff, ...s.customers]);
  console.log('DRY RUN: nothing will be written.\n');
  for (const s of STORES) {
    console.log(`${s.name} (${s.id}), ${s.city}`);
    console.log(`  owner     ${s.owner.name}  ${s.owner.email}`);
    s.staff.forEach((p) => console.log(`  staff     ${p.name}  ${p.email}`));
    s.customers.forEach((p) => console.log(`  customer  ${p.name}  ${p.email}  owes Rs ${p.owed}`));
  }
  console.log(`\nTotals: ${STORES.length} stores, ${STORES.length} owners, ${STORES.reduce((n, s) => n + s.staff.length, 0)} staff, ${STORES.reduce((n, s) => n + s.customers.length, 0)} customers = ${all.length} accounts.`);
  console.log(`Password for every demo account: ${PASSWORD}`);
  process.exit(0);
}

const need = ['NEXT_PUBLIC_FIREBASE_API_KEY', 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', 'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET', 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', 'NEXT_PUBLIC_FIREBASE_APP_ID'];
const missing = need.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing ${missing.join(', ')}.\nRun with: node --env-file=.env.local scripts/seed-demo.mjs`);
  process.exit(1);
}
const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
const auth = getAuth(app);
const db = getFirestore(app);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Create the account, or sign in if it already exists. Returns the uid; the user stays signed in.
async function ensureUser(email) {
  await sleep(400); // stay under Firebase's sign-up rate limits
  try {
    return (await createUserWithEmailAndPassword(auth, email, PASSWORD)).user.uid;
  } catch (e) {
    if (e.code === 'auth/email-already-in-use') return (await signInWithEmailAndPassword(auth, email, PASSWORD)).user.uid;
    throw e;
  }
}

const profile = (uid, p, role, storeId) => ({
  uid, fullName: p.name, email: p.email, phone: p.phone, role, storeId, accountStatus: 'active',
  createdAt: Timestamp.now(), updatedAt: Timestamp.now(),
});
const member = (uid, role) => ({ uid, role, status: 'active', joinedAt: Timestamp.now() });

const summary = [];
try {
  for (const s of STORES) {
    console.log(`\n${s.name}`);

    // Owner + store
    const ownerUid = await ensureUser(s.owner.email);
    const b = writeBatch(db);
    b.set(doc(db, `storeDirectory/${s.id}`), { name: s.name, city: s.city, status: 'active' });
    b.set(doc(db, `stores/${s.id}`), { name: s.name, address: s.address, city: s.city, ownerUid, status: 'active', createdAt: Timestamp.now() }, { merge: true });
    b.set(doc(db, `stores/${s.id}/members/${ownerUid}`), member(ownerUid, 'owner'));
    b.set(doc(db, `users/${ownerUid}`), profile(ownerUid, s.owner, 'owner', s.id));
    for (const p of INVENTORY) b.set(doc(db, `stores/${s.id}/inventory/${p.id}`), { ...p, updatedAt: Timestamp.now() });
    await b.commit();
    summary.push({ role: 'owner', store: s.name, name: s.owner.name, email: s.owner.email });
    console.log(`  owner    ${s.owner.name}`);

    // Staff (active immediately for the demo)
    const staffUids = [];
    for (const p of s.staff) {
      const uid = await ensureUser(p.email);
      staffUids.push(uid);
      const sb = writeBatch(db);
      sb.set(doc(db, `users/${uid}`), profile(uid, p, 'staff', s.id));
      sb.set(doc(db, `stores/${s.id}/members/${uid}`), member(uid, 'staff'));
      await sb.commit();
      summary.push({ role: 'staff', store: s.name, name: p.name, email: p.email });
      console.log(`  staff    ${p.name}`);
    }

    // Customers + ledger record (document id = the customer's uid)
    const customerUids = [];
    for (const p of s.customers) {
      const uid = await ensureUser(p.email);
      customerUids.push(uid);
      const cb = writeBatch(db);
      cb.set(doc(db, `users/${uid}`), profile(uid, p, 'customer', s.id));
      cb.set(doc(db, `stores/${s.id}/members/${uid}`), member(uid, 'customer'));
      cb.set(doc(db, `stores/${s.id}/customers/${uid}`), {
        name: p.name, phone: p.phone, email: p.email, outstandingBalance: p.owed, loyaltyPoints: p.points, createdAt: Timestamp.now(),
      });
      await cb.commit();
      summary.push({ role: 'customer', store: s.name, name: p.name, email: p.email });
      console.log(`  customer ${p.name}`);
    }

    // Sales + repayments, written as the owner/staff who recorded them
    await ensureUser(s.owner.email);
    const sellerUid = ownerUid;
    const tb = writeBatch(db);
    s.customers.forEach((p, i) => {
      const uid = customerUids[i];
      const items = [
        { productId: INVENTORY[0].id, name: INVENTORY[0].name, quantity: 1, unitPrice: INVENTORY[0].unitPrice },
        { productId: INVENTORY[(i % 3) + 1].id, name: INVENTORY[(i % 3) + 1].name, quantity: 2 + (i % 3), unitPrice: INVENTORY[(i % 3) + 1].unitPrice },
      ];
      const subtotal = items.reduce((n, it) => n + it.quantity * it.unitPrice, 0);
      const tax = Math.round(subtotal * 0.05);
      const credit = p.owed > 0;
      tb.set(doc(db, `stores/${s.id}/transactions/txn-${slug(s.id)}-${i + 1}`), {
        transactionId: `TXN-${slug(s.id).slice(0, 3).toUpperCase()}-${100 + i}`, customerId: uid, staffUid: sellerUid,
        items, subtotal, tax, total: subtotal + tax, paymentMethod: credit ? 'Credit' : (i % 2 ? 'UPI' : 'Cash'),
        status: credit ? 'Pending' : 'Paid', createdAt: daysAgo(i + 1),
      });
      if (credit) {
        tb.set(doc(db, `stores/${s.id}/repayments/rep-${slug(s.id)}-${i + 1}`), {
          customerId: uid, amount: 100 + i * 50, paymentMethod: i % 2 ? 'UPI' : 'Cash', status: 'Settled', createdAt: daysAgo(i),
        });
      }
    });
    await tb.commit();
    console.log('  sales and repayments written');
  }
  await signOut(auth);
  console.log('\nDone. Every account uses the password:', PASSWORD);
  console.table(summary);
  process.exit(0);
} catch (e) {
  const code = e?.code ?? '';
  console.error('\nSeed failed:', code || e.message);
  if (code === 'permission-denied') console.error('The demo rules are not published. Paste firestore.dev.rules into Firestore > Rules and Publish, then re-run.');
  if (code === 'auth/operation-not-allowed') console.error('Enable Email/Password under Authentication > Sign-in method.');
  if (code === 'auth/too-many-requests') console.error('Firebase rate-limited sign-ups. Wait a few minutes and re-run; finished accounts are skipped.');
  process.exit(1);
}