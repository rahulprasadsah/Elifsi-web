// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { contactSchema } from "@/lib/contact-schema";
import { enquiryNotification } from "@/lib/email/enquiry";

vi.mock("server-only", () => ({}));

const valid = {
  type: "evrry-partner",
  name: "  Sita  Sharma ",
  email: " sita@example.com ",
  company: "",
  message: "We run a restaurant in Janakpur and want to join Evrry.",
  sourcePage: "/products/evrry",
  turnstileToken: "t",
  website: "",
};

describe("contactSchema", () => {
  it("accepts and tidies a valid enquiry", () => {
    const r = contactSchema.parse(valid);
    expect(r).toMatchObject({ name: "Sita Sharma", email: "sita@example.com", company: null, sourcePage: "/products/evrry" });
  });
  it("rejects bad input with field messages", () => {
    const r = contactSchema.safeParse({ ...valid, type: "spam", email: "nope", message: "hi", name: "" });
    expect(r.success).toBe(false);
    expect(r.error!.issues.map((i) => i.path[0]).sort()).toEqual(["email", "message", "name", "type"]);
  });
  it("only keeps same-site source paths", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "evil", "/a b"]) {
      expect(contactSchema.parse({ ...valid, sourcePage: bad }).sourcePage, bad).toBe("/contact");
    }
    expect(contactSchema.parse({ ...valid, sourcePage: "/contact?stage=evrry" }).sourcePage).toBe("/contact?stage=evrry");
  });
});

describe("rate limit helpers", async () => {
  const { hashIp, nextWindow, clientIp } = await import("@/lib/rate-limit");
  it("hash IPs with the salt, never keeping the IP", () => {
    expect(hashIp("1.2.3.4", "a")).not.toBe(hashIp("1.2.3.4", "b"));
    expect(hashIp("1.2.3.4", "a")).toBe(hashIp("1.2.3.4", "a"));
    expect(hashIp("1.2.3.4", "a")).not.toContain("1.2.3.4");
  });
  it("count hits in a fixed window and reset after it", () => {
    const hour = 3600_000;
    let s = nextWindow(null, 5, hour, 0);
    expect(s).toEqual({ allowed: true, state: { count: 1, windowStartMs: 0 } });
    for (let i = 2; i <= 5; i++) s = nextWindow(s.state, 5, hour, i);
    expect(s.allowed).toBe(true);
    expect(nextWindow(s.state, 5, hour, 10).allowed).toBe(false);
    expect(nextWindow(s.state, 5, hour, hour)).toEqual({ allowed: true, state: { count: 1, windowStartMs: hour } });
  });
  it("read the client IP from the proxy headers", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" }))).toBe("9.9.9.9");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});

describe("enquiry email", () => {
  it("escapes visitor text and replies to the visitor", () => {
    const e = enquiryNotification({
      id: "x",
      typeLabel: "Evrry: Restaurant / Store Partner",
      name: "<b>Sita</b>\r\nBcc: a@b.c",
      email: "sita@example.com",
      company: null,
      message: "<script>x</script>",
      sourcePage: "/products/evrry",
      adminUrl: "https://elifsi.com.np/admin/inquiries/x",
    });
    expect(e.html).not.toContain("<script>");
    expect(e.html).not.toContain("<b>Sita");
    expect(e.subject).not.toMatch(/[\r\n]/);
    expect(e.replyTo).toBe("sita@example.com");
    expect(e.text).toContain("Admin: https://elifsi.com.np/admin/inquiries/x");
  });
});

// ---------- the route ----------

let turnstileOk = true;
let allowed = true;
const created: Record<string, unknown>[] = [];
const sent: { to: string }[] = [];
const afterTasks: Promise<unknown>[] = [];
const limitKeys: string[] = [];

vi.mock("next/server", () => ({ after: (fn: () => unknown) => afterTasks.push(Promise.resolve().then(fn)) }));
vi.mock("@/lib/turnstile", () => ({ isTurnstileConfigured: () => true, verifyTurnstile: async () => turnstileOk }));
vi.mock("@/lib/email/send", () => ({
  notifyAddress: () => "contact@elifsi.com.np",
  sendEmail: async (m: { to: string }) => {
    sent.push(m);
  },
}));
vi.mock("@/lib/firebase/admin", () => ({
  isAdminConfigured: () => true,
  adminDb: () => ({ collection: () => ({ doc: () => ({ id: "inq1", create: async (d: Record<string, unknown>) => created.push(d) }) }) }),
}));
vi.mock("@/lib/rate-limit", async (orig) => ({
  ...(await orig<typeof import("@/lib/rate-limit")>()),
  hitRateLimit: async (key: string) => {
    limitKeys.push(key);
    return allowed;
  },
}));

describe("POST /api/contact", async () => {
  process.env.RATE_LIMIT_SALT = "test-salt";
  const { POST } = await import("@/app/api/contact/route");
  const post = (body: unknown, origin = "http://localhost:3000") =>
    POST(
      new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin, "x-forwarded-for": "1.2.3.4" },
        body: JSON.stringify(body),
      }),
    );

  beforeEach(() => {
    turnstileOk = true;
    allowed = true;
    created.length = 0;
    sent.length = 0;
    afterTasks.length = 0;
    limitKeys.length = 0;
  });

  it("saves the enquiry and emails Elifsi only", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(created[0]).toMatchObject({ type: "evrry-partner", name: "Sita Sharma", status: "new", company: null });
    await Promise.all(afterTasks);
    expect(sent.map((m) => m.to)).toEqual(["contact@elifsi.com.np"]);
    expect(limitKeys[0]).toMatch(/^contact:[0-9a-f]{32}$/);
    expect(limitKeys[0]).not.toContain("1.2.3.4");
  });
  it("silently drops honeypot submissions", async () => {
    const res = await post({ ...valid, website: "http://spam.example" });
    expect(res.status).toBe(201);
    expect(created).toHaveLength(0);
    expect(limitKeys).toHaveLength(0);
  });
  it("rejects cross-site posts, failed Turnstile and too many hits", async () => {
    expect((await post(valid, "https://evil.example")).status).toBe(403);
    turnstileOk = false;
    expect((await post(valid)).status).toBe(400);
    turnstileOk = true;
    allowed = false;
    const res = await post(valid);
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("rate-limited");
    expect(created).toHaveLength(0);
  });
  it("returns field errors", async () => {
    const res = await post({ ...valid, email: "x" });
    expect(res.status).toBe(400);
    expect((await res.json()).fields.email).toBeTruthy();
  });
});
