// Pure rules for the session cookie (docs/TECHNICAL-DESIGN.md §4), kept free
// of Firebase and Next imports so they can be unit-tested directly.

/** Firebase Hosting-compatible cookie name; Vercel passes any name through. */
export const SESSION_COOKIE = "__session";

/** 7 days, the session length agreed in TECHNICAL-DESIGN §4. */
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
export const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

/** Only mint a cookie from a sign-in that happened in the last 5 minutes (Firebase's advice). */
export const RECENT_SIGN_IN_SECONDS = 5 * 60;

export function sessionCookieOptions(production = process.env.NODE_ENV === "production") {
  return {
    httpOnly: true,
    secure: production,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

/** The parts of a decoded Firebase ID token / session cookie these rules read. */
export type TokenClaims = {
  uid: string;
  email?: string;
  email_verified?: boolean;
  auth_time: number;
  admin?: unknown;
  name?: string;
  firebase: { sign_in_provider: string };
};

export type TokenCheck =
  | { ok: true }
  | { ok: false; status: 401 | 403; code: "stale-sign-in" | "email-not-verified" | "no-email" };

/**
 * May this freshly verified ID token become a session?
 * - it must come from a sign-in in the last 5 minutes (a stolen old token can't be upgraded);
 * - the account must have an email (applications are tied to it);
 * - email/password accounts must have verified their email. Google accounts
 *   are verified by Google.
 */
export function checkIdTokenForSession(claims: TokenClaims, nowSeconds = Math.floor(Date.now() / 1000)): TokenCheck {
  if (nowSeconds - claims.auth_time > RECENT_SIGN_IN_SECONDS) return { ok: false, status: 401, code: "stale-sign-in" };
  if (!claims.email) return { ok: false, status: 403, code: "no-email" };
  if (claims.firebase.sign_in_provider === "password" && claims.email_verified !== true) {
    return { ok: false, status: 403, code: "email-not-verified" };
  }
  return { ok: true };
}

export type SessionUser = { uid: string; email: string; admin: boolean };

export function toSessionUser(claims: TokenClaims): SessionUser {
  return { uid: claims.uid, email: claims.email ?? "", admin: claims.admin === true };
}

/**
 * Blocks login CSRF: a cross-site page must not be able to POST its own ID
 * token and sign the visitor into someone else's account. Browsers always
 * send Origin on POST/DELETE fetches.
 */
export function isSameOrigin(origin: string | null, requestUrl: string): boolean {
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(requestUrl).origin;
  } catch {
    return false;
  }
}

/** Where requireUser() sends a signed-out visitor. */
export function signInUrl(returnTo: string): string {
  return `/sign-in?redirect=${encodeURIComponent(returnTo)}`;
}
