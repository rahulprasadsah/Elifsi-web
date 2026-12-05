import { describe, expect, it } from "vitest";
import {
  RECENT_SIGN_IN_SECONDS,
  SESSION_MAX_AGE_SECONDS,
  checkIdTokenForSession,
  isSameOrigin,
  sessionCookieOptions,
  signInUrl,
  toSessionUser,
  type TokenClaims,
} from "@/lib/session-rules";

const NOW = 1_800_000_000;

function claims(over: Partial<TokenClaims> = {}, provider = "password"): TokenClaims {
  return {
    uid: "u1",
    email: "a@example.com",
    email_verified: true,
    auth_time: NOW - 10,
    firebase: { sign_in_provider: provider },
    ...over,
  };
}

describe("checkIdTokenForSession", () => {
  it("accepts a verified email/password sign-in", () => {
    expect(checkIdTokenForSession(claims(), NOW)).toEqual({ ok: true });
  });
  it("rejects an unverified email/password account", () => {
    expect(checkIdTokenForSession(claims({ email_verified: false }), NOW)).toEqual({
      ok: false,
      status: 403,
      code: "email-not-verified",
    });
    expect(checkIdTokenForSession(claims({ email_verified: undefined }), NOW).ok).toBe(false);
  });
  it("accepts Google sign-ins (Google verifies the email)", () => {
    expect(checkIdTokenForSession(claims({ email_verified: true }, "google.com"), NOW).ok).toBe(true);
  });
  it("rejects a sign-in older than 5 minutes", () => {
    const old = claims({ auth_time: NOW - RECENT_SIGN_IN_SECONDS - 1 });
    expect(checkIdTokenForSession(old, NOW)).toMatchObject({ ok: false, status: 401, code: "stale-sign-in" });
    expect(checkIdTokenForSession(claims({ auth_time: NOW - RECENT_SIGN_IN_SECONDS }), NOW).ok).toBe(true);
  });
  it("rejects accounts without an email", () => {
    expect(checkIdTokenForSession(claims({ email: undefined }, "google.com"), NOW)).toMatchObject({
      ok: false,
      code: "no-email",
    });
  });
});

describe("toSessionUser", () => {
  it("only treats admin === true as admin", () => {
    expect(toSessionUser(claims({ admin: true })).admin).toBe(true);
    expect(toSessionUser(claims({ admin: "true" })).admin).toBe(false);
    expect(toSessionUser(claims()).admin).toBe(false);
  });
});

describe("sessionCookieOptions", () => {
  it("is httpOnly, lax, site-wide and lasts 7 days", () => {
    const o = sessionCookieOptions(true);
    expect(o).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    expect(o.maxAge).toBe(SESSION_MAX_AGE_SECONDS);
    expect(SESSION_MAX_AGE_SECONDS).toBe(604800);
  });
  it("drops Secure only outside production (plain-http localhost)", () => {
    expect(sessionCookieOptions(false).secure).toBe(false);
  });
});

describe("isSameOrigin", () => {
  const url = "https://elifsi.com.np/api/auth/session";
  it("accepts the site's own origin", () => {
    expect(isSameOrigin("https://elifsi.com.np", url)).toBe(true);
  });
  it("rejects other sites, other schemes, a missing or a malformed Origin", () => {
    expect(isSameOrigin("https://evil.example", url)).toBe(false);
    expect(isSameOrigin("http://elifsi.com.np", url)).toBe(false);
    expect(isSameOrigin("https://elifsi.com.np.evil.example", url)).toBe(false);
    expect(isSameOrigin(null, url)).toBe(false);
    expect(isSameOrigin("null", url)).toBe(false);
  });
});

describe("signInUrl", () => {
  it("encodes the return path", () => {
    expect(signInUrl("/careers/apply?job=a&b=c")).toBe("/sign-in?redirect=%2Fcareers%2Fapply%3Fjob%3Da%26b%3Dc");
  });
});
