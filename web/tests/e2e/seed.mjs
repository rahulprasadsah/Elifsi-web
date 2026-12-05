// Seeds the Firebase emulators for the end-to-end tests (run by npm run test:e2e
// inside `firebase emulators:exec`). Refuses to run against anything but the
// emulators with a demo- project.
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { E2E_ADMIN, E2E_ENV, E2E_JOB, E2E_PASSWORD, E2E_PROJECT, E2E_USER } from "./env.ts";

for (const [k, v] of Object.entries(E2E_ENV)) process.env[k] = v;
if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST || !E2E_PROJECT.startsWith("demo-")) {
  throw new Error("Refusing to seed: not pointed at the emulators with a demo- project.");
}

initializeApp({ projectId: E2E_PROJECT });
const auth = getAuth();
const db = getFirestore();

const applicant = await auth.createUser({ email: E2E_USER, password: E2E_PASSWORD, emailVerified: true });
const admin = await auth.createUser({ email: E2E_ADMIN, password: E2E_PASSWORD, emailVerified: true });
await auth.setCustomUserClaims(admin.uid, { admin: true });

const now = FieldValue.serverTimestamp();
await db.doc(`jobs/${E2E_JOB.slug}`).set({
  title: E2E_JOB.title,
  code: E2E_JOB.code,
  department: "Engineering",
  location: "Janakpur / Hybrid",
  employmentType: "Full-time",
  summary: "A role that only exists in the end-to-end tests.",
  descriptionMd: "## What you'll do\n- Make the tests pass",
  status: "open",
  openedAt: now,
  closesAt: null,
  createdAt: now,
  updatedAt: now,
  updatedBy: "seed",
});
await db.doc("jobs/e2e-draft").set({ title: "E2E Draft Role", code: "E2E-02", department: "Design", location: "Remote", employmentType: "Contract", summary: "Hidden draft role for tests.", descriptionMd: "", status: "draft", openedAt: null, closesAt: null, createdAt: now, updatedAt: now });

console.log(`Seeded emulators: ${applicant.email}, ${admin.email} (admin), job ${E2E_JOB.slug}.`);
