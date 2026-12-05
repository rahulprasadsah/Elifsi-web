import "server-only";

import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

// Firebase Admin SDK (server only: the "server-only" import makes the build
// fail if this file is ever bundled for the browser). Credentials come from
// FIREBASE_ADMIN_* env vars, never from a committed file.

/** Env files store the key on one line with literal "\n"; turn them back into line breaks. */
export function normalisePrivateKey(raw: string): string {
  let key = raw.trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

/**
 * Tests only: talking to the local emulators under a demo- project. Needs no
 * credentials, and Firebase refuses to reach real services for demo- projects.
 */
function emulatorMode(): boolean {
  return Boolean(
    (process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) &&
      process.env.FIREBASE_ADMIN_PROJECT_ID?.startsWith("demo-"),
  );
}

export function isAdminConfigured(): boolean {
  if (emulatorMode()) return true;
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY,
  );
}

function adminApp(): App {
  if (getApps().length) return getApp();
  if (emulatorMode()) {
    return initializeApp({ projectId: process.env.FIREBASE_ADMIN_PROJECT_ID, storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
  }
  if (!isAdminConfigured()) throw new Error("Firebase Admin credentials are missing (FIREBASE_ADMIN_*).");
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: normalisePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY!),
    }),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

export function adminAuth(): Auth {
  return getAuth(adminApp());
}

export function adminDb(): Firestore {
  return getFirestore(adminApp());
}

/** The default Cloud Storage bucket (CVs live under cvs/{uid}/…). */
export function adminBucket() {
  return getStorage(adminApp()).bucket();
}
