"use client";

import type { User } from "firebase/auth";

// Browser side of the session cookie (docs/TECHNICAL-DESIGN.md §4).

export type AccountInfo = { email: string; admin: boolean };

/** Fired on window after sign-in/out so the header's account menu refreshes. */
export const AUTH_CHANGED_EVENT = "elifsi:auth-changed";

export class SessionError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** Swap a freshly signed-in Firebase user for the server's session cookie. */
export async function startSession(user: User): Promise<AccountInfo> {
  const idToken = await user.getIdToken(true);
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    credentials: "same-origin",
  });
  const data = (await res.json().catch(() => ({}))) as { user?: AccountInfo; error?: string };
  if (!res.ok || !data.user) throw new SessionError(data.error ?? "invalid-token");
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  return data.user;
}

/** The current account from the session cookie, or null. */
export async function fetchAccount(): Promise<AccountInfo | null> {
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: AccountInfo | null };
    return data.user;
  } catch {
    return null;
  }
}

/** Clear the cookie, revoke the session server-side, then go home. */
export async function signOutEverywhere(): Promise<void> {
  try {
    await fetch("/api/auth/session", { method: "DELETE", credentials: "same-origin" });
  } finally {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
    // A full load on purpose: drops any signed-in page state and server-rendered user data.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }
}
