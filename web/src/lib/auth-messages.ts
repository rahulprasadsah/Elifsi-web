// Plain-English messages for Firebase Auth error codes and our own session
// API codes. Wrong password and unknown email share one message, so the form
// never tells a stranger which emails have accounts.

const WRONG_CREDENTIALS = "That email and password don’t match an account. Check them, or reset your password.";

const MESSAGES: Record<string, string> = {
  // Firebase client SDK
  "auth/invalid-credential": WRONG_CREDENTIALS,
  "auth/invalid-login-credentials": WRONG_CREDENTIALS,
  "auth/wrong-password": WRONG_CREDENTIALS,
  "auth/user-not-found": WRONG_CREDENTIALS,
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-password": "Enter your password.",
  "auth/email-already-in-use": "An account with this email already exists. Sign in instead, or reset your password.",
  "auth/weak-password": "Choose a stronger password (at least 8 characters).",
  "auth/password-does-not-meet-requirements": "Choose a stronger password (at least 8 characters).",
  "auth/user-disabled": "This account has been disabled. Contact us if you think that’s a mistake.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Couldn’t reach the sign-in service. Check your connection and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/account-exists-with-different-credential":
    "This email already has an account with a password. Sign in with your email and password instead.",
  "auth/operation-not-allowed": "This sign-in method isn’t turned on yet.",
  "auth/unauthorized-domain": "Sign-in isn’t allowed from this address yet.",
  "auth/requires-recent-login": "Please sign in again to continue.",
  // Our /api/auth/session codes
  "stale-sign-in": "That sign-in took too long. Please sign in again.",
  "email-not-verified": "Verify your email first: open the link we sent you, then sign in.",
  "no-email": "This account has no email address, so it can’t be used here.",
  "invalid-token": "Your sign-in couldn’t be confirmed. Please try again.",
  "auth-not-configured": "Accounts aren’t available right now. Please try again later.",
  "bad-origin": "Your sign-in couldn’t be confirmed. Please reload the page and try again.",
};

/** Codes that mean "the visitor gave up", which deserve no error message. */
const SILENT = new Set(["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"]);

export const GENERIC_AUTH_ERROR = "Something went wrong. Please try again.";

export function authErrorCode(err: unknown): string | null {
  if (err && typeof err === "object" && "code" in err && typeof (err as { code: unknown }).code === "string") {
    return (err as { code: string }).code;
  }
  return null;
}

/** The message to show for an error, or null if nothing should be shown. */
export function authErrorMessage(err: unknown): string | null {
  const code = authErrorCode(err);
  if (code && SILENT.has(code)) return null;
  return (code && MESSAGES[code]) || GENERIC_AUTH_ERROR;
}
