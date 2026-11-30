# Firebase setup for OliVagai

## 1. Console steps (one-time)
1. Authentication > Sign-in method: enable **Email/Password**.
2. Authentication > Settings > Authorized domains: make sure `localhost` (and later your real domain) is listed.
3. Firestore Database: create the database (production mode).
4. (Recommended) Authentication > Settings > Password policy: require at least 8 characters.

## 2. Deploy rules and indexes
    npm i -g firebase-tools        # or use npx
    firebase login
    firebase use <your-project-id>
    firebase deploy --only firestore:rules,firestore:indexes

## 3. Provision the first store and owner (trusted machine only)
See `scripts/provision-owner.mjs`. Use a service-account key stored OUTSIDE the repo
(`GOOGLE_APPLICATION_CREDENTIALS`). Then have the owner set a password via "Forgot password".

## 4. Staff invitations
An owner creates `invitations/{code}` = `{ storeId, role: "staff", status: "active", createdBy, createdAt }`
with a long random code (16+ characters). A staff signup with that code creates a **pending** account;
the owner approves it by setting the member's `status` to `active` (and the user's `accountStatus`).
There is no owner UI for this yet (see "Pending" in the report).

## 5. Test the rules locally
    npm i -D firebase-tools @firebase/rules-unit-testing
    npx firebase emulators:exec --only firestore --project demo-olivagai "node --test tests/"

## 6. .gitignore
Make sure these lines exist: `.env.local`, `.env*.local`, and any service-account `*.json` key.