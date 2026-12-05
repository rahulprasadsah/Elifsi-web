#!/usr/bin/env node
// Deploy firestore.rules and storage.rules to the Firebase project in .env.local,
// with the service-account key (no Firebase CLI login needed).
//
//   npm run deploy-rules                 both
//   npm run deploy-rules -- firestore    only Firestore
//   npm run deploy-rules -- storage      only Storage (the bucket must exist)
//
// Rules are checked by Firebase before release; a syntax error aborts the deploy.

import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getSecurityRules } from "firebase-admin/security-rules";

const which = process.argv[2] ?? "all";
const { FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET } =
  process.env;
if (!FIREBASE_ADMIN_PROJECT_ID || !FIREBASE_ADMIN_CLIENT_EMAIL || !FIREBASE_ADMIN_PRIVATE_KEY) {
  console.error("FIREBASE_ADMIN_* are not set. Fill them in web/.env.local (docs/DEPLOYMENT.md §4).");
  process.exit(1);
}
let privateKey = FIREBASE_ADMIN_PRIVATE_KEY.trim();
if (/^(["']).*\1$/s.test(privateKey)) privateKey = privateKey.slice(1, -1);
privateKey = privateKey.replace(/\\n/g, "\n");

initializeApp({
  credential: cert({ projectId: FIREBASE_ADMIN_PROJECT_ID, clientEmail: FIREBASE_ADMIN_CLIENT_EMAIL, privateKey }),
  storageBucket: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
});
const rules = getSecurityRules();
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

try {
  if (which === "all" || which === "firestore") {
    const r = await rules.releaseFirestoreRulesetFromSource(read("firestore.rules"));
    console.log(`Firestore rules deployed to ${FIREBASE_ADMIN_PROJECT_ID} (ruleset ${r.name}).`);
  }
  if (which === "all" || which === "storage") {
    const r = await rules.releaseStorageRulesetFromSource(read("storage.rules"));
    console.log(`Storage rules deployed to ${NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET} (ruleset ${r.name}).`);
  }
} catch (err) {
  console.error("Deploy failed:", err?.message ?? err);
  process.exit(1);
}
