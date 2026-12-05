// Settings for the end-to-end tests: a production build that talks only to
// the local Firebase emulators under a demo- project ID (which the Firebase
// tools refuse to connect to any real project), with email turned off.
// Values set here win over .env.local, because Next never overrides
// variables that are already in the environment.

export const E2E_PORT = 3100;
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;
export const E2E_PROJECT = "demo-elifsi-e2e";

export const E2E_ENV: Record<string, string> = {
  NEXT_DIST_DIR: ".next-e2e",
  NEXT_PUBLIC_SITE_URL: E2E_BASE_URL,
  NEXT_PUBLIC_FIREBASE_EMULATORS: "1",
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo-api-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: `${E2E_PROJECT}.firebaseapp.com`,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: E2E_PROJECT,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: `${E2E_PROJECT}.appspot.com`,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "0",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:0:web:e2e",
  FIREBASE_ADMIN_PROJECT_ID: E2E_PROJECT,
  // Blank on purpose: the real service-account key from .env.local is never loaded in tests.
  FIREBASE_ADMIN_CLIENT_EMAIL: "",
  FIREBASE_ADMIN_PRIVATE_KEY: "",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_STORAGE_EMULATOR_HOST: "127.0.0.1:9199",
  // Cloudflare's always-pass Turnstile test keys.
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
  TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
  RATE_LIMIT_SALT: "e2e-salt",
  EMAIL_DISABLED: "1",
  RESEND_API_KEY: "",
};

// Seeded accounts (emulator only; these never exist in elifsi-np).
export const E2E_PASSWORD = "E2e-test-password-1";
export const E2E_USER = "applicant@e2e.test";
export const E2E_ADMIN = "admin@e2e.test";
export const E2E_JOB = { slug: "e2e-engineer", title: "E2E Test Engineer", code: "E2E-01" };
