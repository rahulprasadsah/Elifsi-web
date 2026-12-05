// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// The session route and lib/auth with the Admin SDK and Next's request APIs
// mocked: checks the rules without a Firebase project or emulator.

const jar = new Map<string, { value: string; options?: Record<string, unknown> }>();
const verifyIdToken = vi.fn();
const createSessionCookie = vi.fn();
const verifySessionCookie = vi.fn();
const revokeRefreshTokens = vi.fn();
const runTransaction = vi.fn();

vi.mock("server-only", () => ({}));
// after() callbacks run once the response is sent; collect them so tests can await them.
const afterTasks: Promise<unknown>[] = [];
vi.mock("next/server", () => ({ after: (fn: () => unknown) => afterTasks.push(Promise.resolve().then(fn)) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)!.value } : undefined),
    set: (name: string, value: string, options?: Record<string, unknown>) => jar.set(name, { value, options }),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url });
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("@/lib/firebase/admin", () => ({
  isAdminConfigured: () => true,
  adminAuth: () => ({ verifyIdToken, createSessionCookie, verifySessionCookie, revokeRefreshTokens }),
  adminDb: () => ({
    collection: () => ({ doc: () => ({}) }),
    runTransaction,
  }),
}));
// React's cache() only memoises inside a server request; outside it's a pass-through.
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T>(fn: T) => fn }));

const { POST, DELETE, GET } = await import("@/app/api/auth/session/route");
const { requireUser, requireAdmin } = await import("@/lib/auth");

const ORIGIN = "http://localhost:3000";
const now = () => Math.floor(Date.now() / 1000);

function post(body: unknown, origin: string | null = ORIGIN) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (origin) headers.Origin = origin;
  return POST(new Request(`${ORIGIN}/api/auth/session`, { method: "POST", headers, body: JSON.stringify(body) }));
}

function token(over: Record<string, unknown> = {}) {
  return {
    uid: "u1",
    email: "a@example.com",
    email_verified: true,
    auth_time: now(),
    firebase: { sign_in_provider: "password" },
    ...over,
  };
}

beforeEach(() => {
  jar.clear();
  afterTasks.length = 0;
  vi.clearAllMocks();
  createSessionCookie.mockResolvedValue("session-cookie-value");
  runTransaction.mockResolvedValue(undefined);
});

describe("POST /api/auth/session", () => {
  it("sets the 7-day httpOnly cookie for a verified account", async () => {
    verifyIdToken.mockResolvedValue(token());
    const res = await post({ idToken: "tok" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ user: { email: "a@example.com", admin: false } });
    expect(verifyIdToken).toHaveBeenCalledWith("tok", true);
    expect(createSessionCookie).toHaveBeenCalledWith("tok", { expiresIn: 7 * 24 * 3600 * 1000 });
    expect(jar.get("__session")).toMatchObject({
      value: "session-cookie-value",
      options: { httpOnly: true, sameSite: "lax", path: "/", maxAge: 604800 },
    });
    // The users/{uid} row is written after the response.
    await Promise.all(afterTasks);
    expect(runTransaction).toHaveBeenCalledTimes(1);
  });

  it("rejects an unverified email/password account and sets no cookie", async () => {
    verifyIdToken.mockResolvedValue(token({ email_verified: false }));
    const res = await post({ idToken: "tok" });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "email-not-verified" });
    expect(createSessionCookie).not.toHaveBeenCalled();
    expect(jar.has("__session")).toBe(false);
    expect(afterTasks).toHaveLength(0);
  });

  it("accepts Google accounts", async () => {
    verifyIdToken.mockResolvedValue(token({ firebase: { sign_in_provider: "google.com" } }));
    expect((await post({ idToken: "tok" })).status).toBe(200);
  });

  it("rejects a stale sign-in", async () => {
    verifyIdToken.mockResolvedValue(token({ auth_time: now() - 3600 }));
    const res = await post({ idToken: "tok" });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "stale-sign-in" });
  });

  it("rejects a bad or revoked token", async () => {
    verifyIdToken.mockRejectedValue(new Error("auth/id-token-revoked"));
    const res = await post({ idToken: "tok" });
    expect(res.status).toBe(401);
    expect(jar.has("__session")).toBe(false);
  });

  it("rejects a missing token and cross-site requests", async () => {
    expect((await post({})).status).toBe(400);
    expect((await post({ idToken: "tok" }, "https://evil.example")).status).toBe(403);
    expect((await post({ idToken: "tok" }, null)).status).toBe(403);
    expect(verifyIdToken).not.toHaveBeenCalled();
  });

  it("still signs in if saving the profile row fails", async () => {
    verifyIdToken.mockResolvedValue(token());
    runTransaction.mockRejectedValue(new Error("Firestore not created"));
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await post({ idToken: "tok" })).status).toBe(200);
    expect(jar.has("__session")).toBe(true);
    await Promise.all(afterTasks);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });
});

describe("GET and DELETE /api/auth/session", () => {
  it("reports the signed-in account, admin claim included", async () => {
    jar.set("__session", { value: "c" });
    verifySessionCookie.mockResolvedValue(token({ admin: true }));
    expect(await (await GET()).json()).toEqual({ user: { email: "a@example.com", admin: true } });
    expect(verifySessionCookie).toHaveBeenCalledWith("c", true);
  });

  it("reports null for no cookie or an invalid one", async () => {
    expect(await (await GET()).json()).toEqual({ user: null });
    jar.set("__session", { value: "bad" });
    verifySessionCookie.mockRejectedValue(new Error("revoked"));
    expect(await (await GET()).json()).toEqual({ user: null });
  });

  it("sign-out clears the cookie and revokes the user's tokens", async () => {
    jar.set("__session", { value: "c" });
    verifySessionCookie.mockResolvedValue(token());
    const res = await DELETE(new Request(`${ORIGIN}/api/auth/session`, { method: "DELETE", headers: { Origin: ORIGIN } }));
    expect(res.status).toBe(200);
    expect(jar.has("__session")).toBe(false);
    expect(revokeRefreshTokens).toHaveBeenCalledWith("u1");
  });
});

describe("requireUser / requireAdmin", () => {
  it("sends signed-out visitors to sign-in with a safe return path", async () => {
    await expect(requireUser("/careers/apply?job=x")).rejects.toMatchObject({
      url: "/sign-in?redirect=%2Fcareers%2Fapply%3Fjob%3Dx",
    });
    await expect(requireUser("//evil.example")).rejects.toMatchObject({ url: "/sign-in?redirect=%2F" });
  });

  it("returns the user when signed in", async () => {
    jar.set("__session", { value: "c" });
    verifySessionCookie.mockResolvedValue(token());
    await expect(requireUser("/x")).resolves.toEqual({ uid: "u1", email: "a@example.com", admin: false });
  });

  it("404s for anyone without the admin claim", async () => {
    await expect(requireAdmin()).rejects.toThrow("NEXT_NOT_FOUND");
    jar.set("__session", { value: "c" });
    verifySessionCookie.mockResolvedValue(token());
    await expect(requireAdmin()).rejects.toThrow("NEXT_NOT_FOUND");
    verifySessionCookie.mockResolvedValue(token({ admin: true }));
    await expect(requireAdmin()).resolves.toMatchObject({ admin: true });
  });
});
