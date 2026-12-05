"use client";

import { useState, type FormEvent } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { firebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";
import { startSession, SessionError } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-messages";

// Sign-in / create-account panel (prototype: sign-in.html + its app.js block),
// wired to Firebase Auth (docs/TECHNICAL-DESIGN.md §4):
// - sign in with email + password, or Google (popup);
// - create account → verification email → "Check your email" box;
// - forgot password → reset email;
// - then the server swaps the ID token for the session cookie and the
//   visitor returns to ?redirect= (already checked by safeRedirectPath).

type Mode = "sign-in" | "sign-up" | "reset";
type View = "form" | "check-email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NOT_CONFIGURED = "Accounts aren’t available right now. Please try again later.";

export function SignInForm({ redirectTo }: { redirectTo: string | null }) {
  const [mode, setMode] = useState<Mode>("sign-in");
  const [view, setView] = useState<View>("form");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  // true: the account was just created and the email just sent; false: an unverified account signed in.
  const [justCreated, setJustCreated] = useState(false);

  const destination = redirectTo ?? "/";
  // Where the link in the verification / reset email brings the visitor back to.
  const continueUrl = () =>
    `${window.location.origin}/sign-in${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  /** Run an auth step with the busy flag and friendly errors. */
  const run = async (step: () => Promise<void>) => {
    if (!isFirebaseConfigured()) {
      setError(NOT_CONFIGURED);
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await step();
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  /** ID token → session cookie → leave the page. */
  const finish = async (user: User) => {
    const auth = await firebaseAuth();
    try {
      await startSession(user);
    } catch (err) {
      await signOut(auth);
      if (err instanceof SessionError && err.code === "stale-sign-in") {
        setPendingUser(null);
        setView("form");
        setMode("sign-in");
      }
      throw err;
    }
    // The cookie is the sign-in now; the browser SDK needn't stay signed in.
    await signOut(auth);
    window.location.assign(destination);
  };

  const onGoogle = () =>
    run(async () => {
      const auth = await firebaseAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, provider);
      await finish(cred.user);
    });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    const address = email.trim();

    if (mode === "reset") {
      if (!EMAIL_RE.test(address)) {
        setError("Enter a valid email address.");
        return;
      }
      void run(async () => {
        const auth = await firebaseAuth();
        await sendPasswordResetEmail(auth, address, { url: continueUrl() });
        setNotice(`If an account exists for ${address}, a reset link is on its way. Check your inbox.`);
        setBusy(false);
      });
      return;
    }

    if (!EMAIL_RE.test(address) || password.length < 8) {
      setError("Enter a valid email and an 8+ character password.");
      return;
    }

    void run(async () => {
      const auth = await firebaseAuth();
      if (mode === "sign-up") {
        const cred = await createUserWithEmailAndPassword(auth, address, password);
        await sendEmailVerification(cred.user, { url: continueUrl() });
        setPendingUser(cred.user);
        setJustCreated(true);
        setView("check-email");
        setBusy(false);
        return;
      }
      const cred = await signInWithEmailAndPassword(auth, address, password);
      if (!cred.user.emailVerified) {
        setPendingUser(cred.user);
        setJustCreated(false);
        setView("check-email");
        setBusy(false);
        return;
      }
      await finish(cred.user);
    });
  };

  const onVerifiedContinue = () =>
    run(async () => {
      if (!pendingUser) return;
      await pendingUser.reload();
      if (!pendingUser.emailVerified) {
        setError("Your email isn’t verified yet. Open the link in the email we sent, then try again.");
        setBusy(false);
        return;
      }
      await finish(pendingUser);
    });

  const onResend = () =>
    run(async () => {
      if (!pendingUser) return;
      await sendEmailVerification(pendingUser, { url: continueUrl() });
      setNotice("Sent again. It can take a minute; check your spam folder too.");
      setBusy(false);
    });

  const onDifferentAccount = () =>
    run(async () => {
      await signOut(await firebaseAuth());
      setPendingUser(null);
      setView("form");
      setBusy(false);
    });

  const messages = (
    <>
      <p
        id="auth-error"
        hidden={!error}
        role="alert"
        style={{ margin: 0, fontSize: 13.5, color: "var(--accent)", fontWeight: 500 }}
      >
        {error}
      </p>
      <p id="auth-notice" hidden={!notice} role="status" style={{ margin: 0, fontSize: 13.5, color: "var(--neutral)" }}>
        {notice}
      </p>
    </>
  );

  return (
    <>
      <p
        id="redirect-notice"
        hidden={!redirectTo}
        style={{ marginTop: 10, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent)" }}
      >
        After signing in, you will return to {redirectTo}.
      </p>

      {view === "check-email" ? (
        <div id="auth-check-email" className="status-box" style={{ marginTop: 28 }}>
          <h2 className="font-display" style={{ fontSize: 26, textTransform: "uppercase" }}>
            Check your email
          </h2>
          <p style={{ marginTop: 10, fontSize: 14, color: "var(--neutral)" }}>
            {justCreated ? "We sent a verification link to " : "Verify your email first: open the link we sent to "}
            <strong style={{ color: "var(--contrast)" }}>{pendingUser?.email}</strong>
            {justCreated
              ? ". Open it, then come back here and continue."
              : " when you created your account (or resend it below), then continue."}
          </p>
          <div className="form-grid" style={{ marginTop: 16 }}>
            {messages}
            <button
              type="button"
              id="auth-activate-btn"
              className="btn btn-crimson"
              disabled={busy}
              onClick={onVerifiedContinue}
            >
              I’ve verified my email, continue →
            </button>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <button type="button" className="auth-text-btn" disabled={busy} onClick={onResend}>
                Resend the email
              </button>
              <button type="button" className="auth-text-btn" disabled={busy} onClick={onDifferentAccount}>
                Use a different account
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div id="auth-form-panel" style={{ marginTop: 28 }}>
          <button type="button" id="google-oauth-btn" className="oauth-btn" disabled={busy} onClick={onGoogle}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="auth-divider">
            <span>or</span>
          </div>

          {mode === "reset" ? (
            <div style={{ marginBottom: 20 }}>
              <p className="mono-label">Reset your password</p>
              <p style={{ marginTop: 8, fontSize: 14, color: "var(--neutral)" }}>
                Enter your account email and we’ll send you a link to choose a new password.
              </p>
            </div>
          ) : (
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                id="tab-sign-in"
                className={mode === "sign-in" ? "auth-tab active" : "auth-tab"}
                role="tab"
                aria-selected={mode === "sign-in"}
                onClick={() => switchMode("sign-in")}
              >
                Sign In
              </button>
              <button
                type="button"
                id="tab-sign-up"
                className={mode === "sign-up" ? "auth-tab active" : "auth-tab"}
                role="tab"
                aria-selected={mode === "sign-up"}
                onClick={() => switchMode("sign-up")}
              >
                Create Account
              </button>
            </div>
          )}

          <form id="auth-form" className="form-grid" noValidate onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {mode !== "reset" ? (
              <div className="field">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                />
                {/* Only on Create Account (the prototype's inline display:block overrode `hidden`). */}
                {mode === "sign-up" ? (
                  <span id="auth-pw-hint" className="mono-label" style={{ marginTop: 6, display: "block" }}>
                    At least 8 characters.
                  </span>
                ) : (
                  <button
                    type="button"
                    className="auth-text-btn"
                    style={{ marginTop: 8 }}
                    onClick={() => switchMode("reset")}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
            ) : null}
            {messages}
            <button
              type="submit"
              id="auth-submit-btn"
              className="btn btn-crimson btn-lg"
              disabled={busy}
              style={{ width: "100%", justifyContent: "center" }}
            >
              {busy ? "Please wait…" : mode === "sign-in" ? "Sign In" : mode === "sign-up" ? "Create Account" : "Send Reset Link"}
            </button>
            {mode === "reset" ? (
              <button type="button" className="auth-text-btn" onClick={() => switchMode("sign-in")}>
                ← Back to sign in
              </button>
            ) : null}
          </form>
        </div>
      )}
    </>
  );
}
