import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { adminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { safeRedirectPath } from "@/lib/redirect";
import { SESSION_COOKIE, signInUrl, toSessionUser, type SessionUser, type TokenClaims } from "@/lib/session-rules";

export type { SessionUser };

/**
 * The signed-in user from the `__session` cookie, or null. Checks revocation
 * too, so signing out (which revokes tokens) ends every session at once.
 * Cached per request. Reading cookies makes the calling page dynamic.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  if (!isAdminConfigured()) return null;
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  try {
    const claims = await adminAuth().verifySessionCookie(cookie, true);
    return toSessionUser(claims as unknown as TokenClaims);
  } catch {
    return null;
  }
});

/** Signed-in user, or a redirect to /sign-in that returns to `returnTo` afterwards. */
export async function requireUser(returnTo: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(signInUrl(safeRedirectPath(returnTo)));
  return user;
}

/** Admin user, or a 404, so the admin area's existence isn't revealed. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user?.admin) notFound();
  return user;
}
