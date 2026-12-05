#!/usr/bin/env node
// Import the prototype's roles (src/lib/data/jobs-seed.ts) into Firestore `jobs/{slug}`.
//
//   npm run seed-jobs            add roles that don't exist yet (existing ones are left alone)
//   npm run seed-jobs -- --force overwrite existing roles with the seed text
//
// Status comes from the seed file. Reads FIREBASE_ADMIN_* from .env.local.

import { cert, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { seedJobs } from "../src/lib/data/jobs-seed.ts";

const force = process.argv.includes("--force");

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
const db = getFirestore();

for (const job of seedJobs) {
  const { slug, ...fields } = job;
  delete fields.openedAt;
  delete fields.closesAt;
  const ref = db.collection("jobs").doc(slug);
  const exists = (await ref.get()).exists;
  if (exists && !force) {
    console.log(`skip   ${slug} (already in Firestore; use --force to overwrite)`);
    continue;
  }
  const now = FieldValue.serverTimestamp();
  await ref.set({
    ...fields,
    openedAt: fields.status === "open" ? now : null,
    closesAt: null,
    createdAt: now,
    updatedAt: now,
    updatedBy: "seed-script",
  });
  console.log(`${exists ? "update" : "add   "} ${slug} (${fields.status})`);
}
console.log("Done. The site picks this up within 5 minutes (or restart the dev server).");
