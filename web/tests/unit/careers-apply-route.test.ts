// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

// /api/careers/apply with Firebase, Turnstile and email mocked.

const user = { uid: "u1", email: "sita@example.com", admin: false };
let currentUser: typeof user | null = user;
let turnstileOk = true;
let jobDoc: Record<string, unknown> | undefined;
let cvMeta: Record<string, unknown> | Error;
let earlier: { jobSlug: string | null; createdAt: { toMillis: () => number } }[];
const created: Record<string, unknown>[] = [];
const sent: { to: string; subject: string }[] = [];
const afterTasks: Promise<unknown>[] = [];

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => afterTasks.push(Promise.resolve().then(fn)) }));
vi.mock("@/lib/auth", () => ({ getCurrentUser: async () => currentUser }));
vi.mock("@/lib/turnstile", () => ({ isTurnstileConfigured: () => true, verifyTurnstile: async () => turnstileOk }));
vi.mock("@/lib/email/send", () => ({
  notifyAddress: () => "contact@elifsi.com.np",
  sendEmail: async (m: { to: string; subject: string }) => {
    sent.push(m);
  },
}));
vi.mock("@/lib/firebase/admin", () => {
  const applications = {
    doc: () => ({ id: "app-new" }),
    where: () => ({ kind: "query" }),
  };
  const jobs = { doc: () => ({ get: async () => ({ data: () => jobDoc }) }) };
  return {
    isAdminConfigured: () => true,
    adminBucket: () => ({
      file: () => ({
        getMetadata: async () => {
          if (cvMeta instanceof Error) throw cvMeta;
          return [cvMeta];
        },
      }),
    }),
    adminDb: () => ({
      collection: (name: string) => (name === "jobs" ? jobs : applications),
      runTransaction: async (fn: (tx: unknown) => Promise<void>) =>
        fn({
          get: async () => ({ docs: earlier.map((e) => ({ get: (k: string) => (e as Record<string, unknown>)[k] })) }),
          create: (_ref: unknown, data: Record<string, unknown>) => created.push(data),
        }),
    }),
  };
});

const { POST } = await import("@/app/api/careers/apply/route");

const ORIGIN = "http://localhost:3000";
const body = {
  fullName: "Sita Sharma",
  phone: "",
  jobSlug: "full-stack-developer",
  roleOfInterest: "anything the browser sent",
  department: "Engineering",
  portfolioUrl: "https://github.com/sita",
  message: "I built and shipped a booking system for a clinic.",
  cvPath: "cvs/u1/abcdef12-3456/cv.pdf",
  cvFileName: "My CV.pdf",
  turnstileToken: "tok",
};

function post(b: unknown = body, origin = ORIGIN) {
  return POST(
    new Request(`${ORIGIN}/api/careers/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify(b),
    }),
  );
}

beforeEach(() => {
  currentUser = user;
  turnstileOk = true;
  jobDoc = { title: "Full-Stack Software Developer", status: "open", closesAt: null };
  cvMeta = { size: "12345", contentType: "application/pdf" };
  earlier = [];
  created.length = 0;
  sent.length = 0;
  afterTasks.length = 0;
});

describe("POST /api/careers/apply", () => {
  it("saves the application with the session email and the job's real title, then emails both sides", async () => {
    const res = await post();
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, id: "app-new" });
    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({
      uid: "u1",
      email: "sita@example.com",
      jobSlug: "full-stack-developer",
      jobTitle: "Full-Stack Software Developer",
      status: "new",
      phone: null,
      cv: { path: body.cvPath, fileName: "My CV.pdf", contentType: "application/pdf", size: 12345 },
    });
    await Promise.all(afterTasks);
    expect(sent.map((m) => m.to).sort()).toEqual(["contact@elifsi.com.np", "sita@example.com"]);
  });

  it("uses the typed role for general interest", async () => {
    await post({ ...body, jobSlug: "", roleOfInterest: "Data engineer" });
    expect(created[0]).toMatchObject({ jobSlug: null, jobTitle: "Data engineer" });
    await post({ ...body, jobSlug: "", roleOfInterest: "" });
    expect(created[1]).toMatchObject({ jobTitle: "General interest" });
  });

  it("requires a session, same origin and a passing Turnstile check", async () => {
    currentUser = null;
    expect((await post()).status).toBe(401);
    currentUser = user;
    expect((await post(body, "https://evil.example")).status).toBe(403);
    turnstileOk = false;
    expect((await post()).status).toBe(400);
    expect(created).toHaveLength(0);
  });

  it("returns field errors for invalid input", async () => {
    const res = await post({ ...body, message: "short", department: "Sales" });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("invalid");
    expect(Object.keys(data.fields).sort()).toEqual(["department", "message"]);
  });

  it("refuses closed, draft or past-deadline jobs", async () => {
    jobDoc = { title: "X", status: "closed" };
    expect((await post()).status).toBe(409);
    jobDoc = undefined;
    expect((await post()).status).toBe(409);
    jobDoc = { title: "X", status: "open", closesAt: Object.assign(Object.create((await import("firebase-admin/firestore")).Timestamp.prototype), { toMillis: () => Date.now() - 1000 }) };
    expect((await post()).status).toBe(409);
    expect(created).toHaveLength(0);
  });

  it("refuses someone else's CV, a missing file, or a wrong type", async () => {
    expect((await post({ ...body, cvPath: "cvs/u2/abcdef12-3456/cv.pdf" })).status).toBe(400);
    cvMeta = new Error("No such object");
    expect((await post()).status).toBe(400);
    cvMeta = { size: "100", contentType: "image/png" };
    expect((await post()).status).toBe(400);
    cvMeta = { size: String(6 * 1024 * 1024), contentType: "application/pdf" };
    expect((await post()).status).toBe(400);
    expect(created).toHaveLength(0);
  });

  it("enforces one application per job and 3 per day", async () => {
    earlier = [{ jobSlug: "full-stack-developer", createdAt: { toMillis: () => Date.now() - 86400_000 * 30 } }];
    let res = await post();
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("already-applied");
    earlier = [1, 2, 3].map((h) => ({ jobSlug: null, createdAt: { toMillis: () => Date.now() - h * 3600_000 } }));
    res = await post();
    expect((await res.json()).error).toBe("daily-limit");
    expect(created).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it("still succeeds when an email fails", async () => {
    const mod = await import("@/lib/email/send");
    const spy = vi.spyOn(mod, "sendEmail").mockRejectedValue(new Error("Resend down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await post()).status).toBe(201);
    await Promise.all(afterTasks);
    expect(log).toHaveBeenCalled();
    spy.mockRestore();
    log.mockRestore();
  });
});
