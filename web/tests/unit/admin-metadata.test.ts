// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

let user: { uid: string; email: string; admin: boolean } | null = null;
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ getCurrentUser: async () => user }));
const { adminMetadata } = await import("@/lib/admin/metadata");

describe("adminMetadata", () => {
  it("shows the normal 404 title to anyone but an admin, so /admin isn't revealed", async () => {
    user = null;
    expect((await adminMetadata("Dashboard")).title).toEqual({ absolute: "Page not found — Elifsi Technologies" });
    user = { uid: "u", email: "a@b.c", admin: false };
    expect(JSON.stringify(await adminMetadata("Dashboard"))).not.toContain("Admin");
  });
  it("gives admins the real, noindexed title", async () => {
    user = { uid: "u", email: "a@b.c", admin: true };
    expect(await adminMetadata("Job openings")).toEqual({
      title: { absolute: "Job openings — Elifsi Admin" },
      robots: { index: false, follow: false },
    });
  });
});
