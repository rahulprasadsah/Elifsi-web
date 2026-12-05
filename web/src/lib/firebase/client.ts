"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, inMemoryPersistence, setPersistence, type Auth } from "firebase/auth";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";

// Firebase browser SDK (docs/TECHNICAL-DESIGN.md §4). The web config is public
// by design; security comes from Auth, the session cookie and the rules.
//
// authDomain: "<project>.firebaseapp.com" locally, "elifsi.com.np" in
// production, where next.config.ts proxies /__/auth/* to Firebase (§4.8).

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** Test builds only (npm run test:e2e): talk to the local Firebase emulators, never elifsi-np. */
const USE_EMULATORS = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1";

export function isFirebaseConfigured(): boolean {
  return Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
}

/** The Firebase app, created on first use (never during server rendering). */
export function firebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured()) throw new Error("Firebase web config is missing (NEXT_PUBLIC_FIREBASE_*).");
  return getApps().length ? getApp() : initializeApp(config);
}

let authPromise: Promise<Auth> | null = null;

/**
 * Firebase Auth for the browser. The server session cookie is the real
 * sign-in: the browser SDK only signs in long enough to get an ID token, so
 * it keeps nothing in storage (in-memory persistence, as Firebase advises for
 * session cookies). Closing the tab forgets it; the cookie stays.
 */
export function firebaseAuth(): Promise<Auth> {
  authPromise ??= (async () => {
    const auth = getAuth(firebaseApp());
    if (USE_EMULATORS) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    await setPersistence(auth, inMemoryPersistence);
    return auth;
  })();
  return authPromise;
}

/** Cloud Storage for the browser (CV uploads only; see app/api/careers/upload-token). */
let storage: FirebaseStorage | null = null;

export function firebaseStorage(): FirebaseStorage {
  if (!storage) {
    storage = getStorage(firebaseApp());
    if (USE_EMULATORS) connectStorageEmulator(storage, "127.0.0.1", 9199);
  }
  return storage;
}
