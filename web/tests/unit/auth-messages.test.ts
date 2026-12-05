import { describe, expect, it } from "vitest";
import { GENERIC_AUTH_ERROR, authErrorCode, authErrorMessage } from "@/lib/auth-messages";

describe("authErrorMessage", () => {
  it("gives wrong password and unknown email the same message (no account probing)", () => {
    const a = authErrorMessage({ code: "auth/wrong-password" });
    expect(a).toBe(authErrorMessage({ code: "auth/user-not-found" }));
    expect(a).toBe(authErrorMessage({ code: "auth/invalid-credential" }));
  });
  it("explains the session API's own codes", () => {
    expect(authErrorMessage({ code: "email-not-verified" })).toMatch(/verify your email/i);
    expect(authErrorMessage({ code: "stale-sign-in" })).toMatch(/sign in again/i);
  });
  it("says nothing when the visitor closed the Google window", () => {
    expect(authErrorMessage({ code: "auth/popup-closed-by-user" })).toBeNull();
    expect(authErrorMessage({ code: "auth/cancelled-popup-request" })).toBeNull();
  });
  it("falls back to a generic message and never shows raw errors", () => {
    expect(authErrorMessage({ code: "auth/something-new" })).toBe(GENERIC_AUTH_ERROR);
    expect(authErrorMessage(new Error("internal detail"))).toBe(GENERIC_AUTH_ERROR);
    expect(authErrorMessage("x")).toBe(GENERIC_AUTH_ERROR);
  });
});

describe("authErrorCode", () => {
  it("reads string codes only", () => {
    expect(authErrorCode({ code: "auth/x" })).toBe("auth/x");
    expect(authErrorCode({ code: 5 })).toBeNull();
    expect(authErrorCode(null)).toBeNull();
  });
});
