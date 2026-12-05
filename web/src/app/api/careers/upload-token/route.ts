import { getCurrentUser } from "@/lib/auth";
import { adminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { isSameOrigin } from "@/lib/session-rules";

// POST → { token }: a one-time Firebase custom token for the signed-in user.
// Since Phase 2 the browser isn't signed in to Firebase (the session cookie
// is), but CVs upload straight from the browser to Storage (Vercel's 4.5 MB
// body limit is below the 5 MB CV limit). The apply form signs in with this
// token just for the upload, then signs out. Storage rules only let a user
// write under cvs/{their uid}/. Custom tokens expire after 1 hour.

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers.get("origin"), request.url)) {
    return Response.json({ error: "bad-origin" }, { status: 403, headers: noStore });
  }
  if (!isAdminConfigured()) return Response.json({ error: "not-configured" }, { status: 503, headers: noStore });
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "signed-out" }, { status: 401, headers: noStore });
  const token = await adminAuth().createCustomToken(user.uid);
  return Response.json({ token, uid: user.uid }, { headers: noStore });
}
