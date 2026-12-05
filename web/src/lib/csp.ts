// Content-Security-Policy (docs/TECHNICAL-DESIGN.md §7.6). Pure, unit-tested;
// used by next.config.ts.
//
// Scripts allow 'unsafe-inline' because the site is statically rendered: the
// per-request nonces a stricter policy needs would make every page dynamic.
// The real protection is everything else here (no third-party script hosts
// beyond the three we use, no plugins, no framing, no foreign form targets),
// plus React's escaping and the absence of raw HTML from users.

export function contentSecurityPolicy({
  dev,
  authDomain,
  emulators = false,
}: {
  dev: boolean;
  authDomain: string;
  /** Test builds that talk to the local Firebase emulators (plain http on 127.0.0.1). */
  emulators?: boolean;
}): string {
  const firebaseAuthOrigin = `https://${authDomain}`;
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(dev ? ["'unsafe-eval'"] : []), // React dev tools / Fast Refresh only
      "https://challenges.cloudflare.com", // Turnstile
      "https://apis.google.com", // Google sign-in popup helper
      ...(dev ? ["https://va.vercel-scripts.com"] : []), // Vercel Analytics debug script (dev only; prod is same-origin)
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https://images.unsplash.com"],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      "https://identitytoolkit.googleapis.com",
      "https://securetoken.googleapis.com",
      "https://firebasestorage.googleapis.com",
      "https://challenges.cloudflare.com",
      ...(dev ? ["ws:", "wss:"] : []), // dev server hot reload
      ...(emulators ? ["http://127.0.0.1:9099", "http://127.0.0.1:9199"] : []),
    ],
    "frame-src": ["'self'", "https://challenges.cloudflare.com", firebaseAuthOrigin],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "manifest-src": ["'self'"],
  };
  const parts = Object.entries(directives).map(([k, v]) => `${k} ${[...new Set(v)].join(" ")}`);
  if (!dev && !emulators) parts.push("upgrade-insecure-requests");
  return parts.join("; ");
}
