import { describe, expect, it } from "vitest";
import { closingDateToDate, dateToClosingDay, jobSchema, slugify } from "@/lib/admin/job-schema";
import { filterApplications, retainUntilFor, type ApplicationRow } from "@/lib/admin/application-status";
import { fieldErrors } from "@/lib/careers/application";

const job = {
  slug: "backend-engineer",
  title: "  Backend Engineer ",
  code: "ENG-04",
  department: "Engineering",
  location: "Janakpur / Hybrid",
  employmentType: "Full-time",
  summary: "Build reliable APIs for client products.",
  descriptionMd: "## What you'll do\n- Build",
  status: "open",
  closesAt: "",
};

describe("slugify", () => {
  it("makes URL slugs from titles", () => {
    expect(slugify("UI / UX Product Designer")).toBe("ui-ux-product-designer");
    expect(slugify("AI & Automation Engineer")).toBe("ai-and-automation-engineer");
    expect(slugify("  Café Développeur!  ")).toBe("cafe-developpeur");
    expect(slugify("x".repeat(100)).length).toBe(80);
  });
});

describe("jobSchema", () => {
  it("accepts a valid job and trims text", () => {
    const r = jobSchema.parse(job);
    expect(r.title).toBe("Backend Engineer");
    expect(r.closesAt).toBeNull();
  });
  it("rejects bad slugs, including ones that clash with routes", () => {
    for (const slug of ["Has Caps", "double--dash", "-start", "apply", "a"]) {
      const r = jobSchema.safeParse({ ...job, slug });
      expect(r.success, slug).toBe(false);
    }
    expect(fieldErrors(jobSchema.safeParse({ ...job, slug: "apply" }).error!).slug).toMatch(/reserved/);
  });
  it("requires the main fields and known options", () => {
    const r = jobSchema.safeParse({ ...job, title: "", summary: "short", status: "live", department: "Sales" });
    expect(Object.keys(fieldErrors(r.error!)).sort()).toEqual(["department", "status", "summary", "title"]);
  });
  it("accepts a closing date", () => {
    expect(jobSchema.parse({ ...job, closesAt: "2027-01-31" }).closesAt).toBe("2027-01-31");
    expect(jobSchema.safeParse({ ...job, closesAt: "31/01/2027" }).success).toBe(false);
  });
});

describe("closing dates (Nepal time)", () => {
  it("close at the end of the day in Nepal and round-trip", () => {
    const d = closingDateToDate("2027-01-31");
    expect(d.toISOString()).toBe("2027-01-31T18:14:59.000Z");
    expect(dateToClosingDay(d)).toBe("2027-01-31");
  });
});

describe("retainUntilFor", () => {
  it("keeps 12 months after a change, and forever once hired", () => {
    const now = Date.parse("2026-12-05T00:00:00Z");
    expect(retainUntilFor("reviewing", now)?.toISOString()).toBe("2027-12-05T00:00:00.000Z");
    expect(retainUntilFor("hired", now)).toBeNull();
  });
});

describe("filterApplications", () => {
  const rows: ApplicationRow[] = [
    { id: "1", name: "Sita Sharma", email: "sita@example.com", jobSlug: "a", jobTitle: "A", status: "new", createdAt: "2026-12-04T10:00:00Z" },
    { id: "2", name: "Ram Yadav", email: "ram@example.com", jobSlug: null, jobTitle: "General interest", status: "reviewing", createdAt: "2026-12-01T10:00:00Z" },
    { id: "3", name: "Gita", email: "gita@mail.np", jobSlug: "b", jobTitle: "B", status: "new", createdAt: null },
  ];
  const ids = (f: Parameters<typeof filterApplications>[1]) => filterApplications(rows, f).map((r) => r.id);
  it("filters by role, general interest, status and search", () => {
    expect(ids({})).toEqual(["1", "2", "3"]);
    expect(ids({ job: "a" })).toEqual(["1"]);
    expect(ids({ job: "general" })).toEqual(["2"]);
    expect(ids({ status: "new" })).toEqual(["1", "3"]);
    expect(ids({ q: "SITA" })).toEqual(["1"]);
    expect(ids({ q: "mail.np" })).toEqual(["3"]);
  });
  it("filters by date range in Nepal time", () => {
    expect(ids({ from: "2026-12-02" })).toEqual(["1"]);
    expect(ids({ to: "2026-12-02" })).toEqual(["2"]);
  });
});
