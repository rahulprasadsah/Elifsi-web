#!/usr/bin/env node
// Grant or remove the `admin` custom claim (docs/TECHNICAL-DESIGN.md §4.6).
//
//   npm run set-admin -- contact@elifsi.com.np
//   npm run set-admin -- contact@elifsi.com.np --revoke
//
// Reads FIREBASE_ADMIN_* from .env.local (the npm script passes --env-file).
// The person must already have an account (signed up on /sign-in). Their
// current sessions are ended, so they sign in again and get the new role.

import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const args = process.argv.slice(2);
const revoke = args.includes("--revoke");
const email = args.find((a) => !a.startsWith("--"));

if (!email) {
  console.error("Usage: npm run set-admin -- <email> [--revoke]");
  process.exit(1);
}

const { FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY } = process.env;
if (!FIREBASE_ADMIN_PROJECT_ID || !FIREBASE_ADMIN_CLIENT_EMAIL || !FIREBASE_ADMIN_PRIVATE_KEY) {
  console.error("FIREBASE_ADMIN_* are not set. Fill them in web/.env.local (docs/DEPLOYMENT.md §4).");
  process.exit(1);
}

let privateKey = FIREBASE_ADMIN_PRIVATE_KEY.trim();
if (/^(["']).*\1$/s.test(privateKey)) privateKey = privateKey.slice(1, -1);
privateKey = privateKey.replace(/\\n/g, "\n");

initializeApp({
  credential: cert({ projectId: FIREBASE_ADMIN_PROJECT_ID, clientEmail: FIREBASE_ADMIN_CLIENT_EMAIL, privateKey }),
});
const auth = getAuth();

try {
  const user = await auth.getUserByEmail(email);
  const claims = { ...(user.customClaims ?? {}) };
  if (revoke) delete claims.admin;
  else claims.admin = true;
  await auth.setCustomUserClaims(user.uid, claims);
  await auth.revokeRefreshTokens(user.uid);
  console.log(`${revoke ? "Removed admin from" : "Made admin:"} ${email} (uid ${user.uid}).`);
  console.log("Their sessions were ended: they need to sign in again for the change to apply.");
} catch (err) {
  if (err?.code === "auth/user-not-found") {
    console.error(`No account for ${email}. Create it on /sign-in first.`);
  } else {
    console.error(err?.message ?? err);
  }
  process.exit(1);
}
