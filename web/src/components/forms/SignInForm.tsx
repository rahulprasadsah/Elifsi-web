"use client";

import { useEffect, useState, type FormEvent } from "react";
import { safeRedirectPath } from "@/lib/redirect";

// Sign-in / create-account panel (prototype: sign-in.html + its app.js block).
// The prototype's demo-account buttons are gone (docs/PAGE-MAP.md).
//
// PHASE 1: layout and validation only. Firebase Auth (email + Google) and the
// session cookie are wired up in Phase 2; until then submitting explains that.

type Mode = "sign-in" | "sign-up";

const NOT_CONNECTED = "Accounts aren’t connected yet. Sign-in opens once Firebase Auth is set up.";

export function SignInForm() {
  const [mode, setMode] = useState<Mode>("sign-in");
  const [error, setError] = useState<string | null>(null);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);

  // ?redirect=… is where the visitor returns after signing in (same-site paths only).
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("redirect");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once after hydration
    if (raw) setRedirectTo(safeRedirectPath(raw));
  }, []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      setError("Enter a valid email and an 8+ character password.");
      return;
    }
    setError(NOT_CONNECTED);
  };

  return (
    <>
      <p
        id="redirect-notice"
        hidden={!redirectTo}
        style={{ marginTop: 10, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent)" }}
      >
        After signing in, you will return to {redirectTo}.
      </p>

      <div id="auth-form-panel" style={{ marginTop: 28 }}>
        <button type="button" id="google-oauth-btn" className="oauth-btn" onClick={() => setError(NOT_CONNECTED)}>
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

        <form id="auth-form" className="form-grid" noValidate onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input id="auth-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" />
          </div>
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
            ) : null}
          </div>
          <p
            id="auth-error"
            hidden={!error}
            role="alert"
            style={{ margin: 0, fontSize: 13.5, color: "var(--accent)", fontWeight: 500 }}
          >
            {error}
          </p>
          <button type="submit" id="auth-submit-btn" className="btn btn-crimson btn-lg" style={{ width: "100%", justifyContent: "center" }}>
            {mode === "sign-in" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </>
  );
}
