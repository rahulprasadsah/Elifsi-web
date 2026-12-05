/**
 * Only allow same-site relative paths as a post-sign-in redirect target
 * (from IECHM). Also rejects backslashes and control characters, which some
 * browsers normalise into "//other-site".
 */
export function safeRedirectPath(path: string | undefined | null, fallback = "/"): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(path)) return fallback;
  return path;
}
