import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { adminAuth, adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  checkIdTokenForSession,
  isSameOrigin,
  sessionCookieOptions,
  toSessionUser,
  type TokenClaims,
} from "@/lib/session-rules";

// Session cookie API (docs/TECHNICAL-DESIGN.md §4).
//   GET    → { user: { email, admin } | null }   (header account menu)
//   POST   { idToken } → sets the 7-day __session cookie
//   DELETE → clears the cookie and revokes the user's refresh tokens

const noStore = { "Cache-Control": "no-store" };

function error(status: number, code: string) {
  return Response.json({ error: code }, { status, headers: noStore });
}

export async function GET() {
  const user = await getCurrentUser();
  return Response.json({ user: user ? { email: user.email, admin: user.admin } : null }, { headers: noStore });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.url)) return error(403, "bad-origin");
  if (!isAdminConfigured()) return error(503, "auth-not-configured");

  let idToken: unknown;
  try {
    ({ idToken } = await request.json());
  } catch {
    return error(400, "bad-request");
  }
  if (typeof idToken !== "string" || idToken.length === 0 || idToken.length > 4096) return error(400, "bad-request");

  let claims: TokenClaims;
  try {
    claims = (await adminAuth().verifyIdToken(idToken, true)) as unknown as TokenClaims;
  } catch {
    return error(401, "invalid-token");
  }

  const check = checkIdTokenForSession(claims);
  if (!check.ok) return error(check.status, check.code);

  let sessionCookie: string;
  try {
    sessionCookie = await adminAuth().createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_MS });
  } catch {
    return error(401, "invalid-token");
  }

  // Profile row (DATA-MODEL users/{uid}), written after the response: the
  // Firestore transaction takes 1-2 s and only records the profile, so it
  // mustn't slow sign-in down, and a Firestore problem mustn't block it.
  after(async () => {
    try {
      const ref = adminDb().collection("users").doc(claims.uid);
      await adminDb().runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const now = FieldValue.serverTimestamp();
        const profile = {
          email: claims.email,
          displayName: claims.name ?? null,
          provider: claims.firebase.sign_in_provider,
          lastSignInAt: now,
        };
        if (snap.exists) tx.update(ref, profile);
        else tx.set(ref, { ...profile, createdAt: now });
      });
    } catch (err) {
      console.error("[auth/session] could not save users/%s: %s", claims.uid, err instanceof Error ? err.message : err);
    }
  });

  (await cookies()).set(SESSION_COOKIE, sessionCookie, sessionCookieOptions());
  const user = toSessionUser(claims);
  return Response.json({ user: { email: user.email, admin: user.admin } }, { headers: noStore });
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.url)) return error(403, "bad-origin");
  const user = await getCurrentUser();
  (await cookies()).delete(SESSION_COOKIE);
  if (user) {
    try {
      await adminAuth().revokeRefreshTokens(user.uid);
    } catch (err) {
      console.error("[auth/session] revoke failed: %s", err instanceof Error ? err.message : err);
    }
  }
  return Response.json({ ok: true }, { headers: noStore });
}
