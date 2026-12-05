// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { applicationConfirmation, applicationNotification, type ApplicationEmailData } from "@/lib/email/application";
import { greetingName } from "@/lib/email/layout";
import { jobPostingJsonLd, jsonLdString } from "@/lib/job-posting";
import type { Job } from "@/lib/data/jobs-seed";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn }));
const { toJob, visibleJobs } = await import("@/lib/cms/jobs");

const data: ApplicationEmailData = {
  id: "app123",
  fullName: 'Sita <b>"Sharma"</b>',
  email: "sita@example.com",
  phone: null,
  jobTitle: "Full-Stack\r\nBcc: evil@example.com",
  department: "Engineering",
  portfolioUrl: "https://github.com/sita?a=1&b=<x>",
  message: "Line one\n<script>alert(1)</script>",
  cvFileName: "cv.pdf",
  siteUrl: "https://elifsi.com.np",
};

describe("application emails", () => {
  it("escape everything the applicant typed", () => {
    const { html } = applicationNotification(data);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("Line one<br>");
    expect(html).toContain('href="https://github.com/sita?a=1&amp;b=&lt;x&gt;"');
  });
  it("keep subjects on one line and reply to the applicant", () => {
    const n = applicationNotification(data);
    expect(n.subject).not.toMatch(/[\r\n]/);
    expect(n.replyTo).toBe("sita@example.com");
    expect(applicationConfirmation(data).subject).not.toMatch(/[\r\n]/);
  });
  it("skip empty rows and include a plain-text part", () => {
    const n = applicationNotification(data);
    expect(n.html).not.toContain(">Phone<");
    expect(n.text).toContain("Reference: app123");
    expect(n.text).not.toContain("Phone:");
  });
  it("greet by first name only when it's plainly a name", () => {
    expect(greetingName("Sita Sharma")).toBe("Sita");
    expect(greetingName("www.spam.com")).toBe("there");
    expect(greetingName("<b>")).toBe("there");
    expect(applicationConfirmation({ ...data, fullName: "Ram Yadav" }).html).toContain("Hi Ram,");
  });
});

const job: Job = {
  slug: "full-stack-developer",
  title: "Full-Stack Software Developer",
  code: "ENG-01",
  department: "Engineering",
  location: "Janakpur / Hybrid",
  employmentType: "Full-time",
  summary: "Build things.",
  descriptionMd: "## What you'll do\n- **Ship** features",
  status: "open",
  openedAt: "2026-12-05T05:00:00.000Z",
  closesAt: null,
};

describe("jobs", () => {
  const snap = (id: string, d: Record<string, unknown> | undefined) => ({ id, data: () => d });
  it("map Firestore docs with safe defaults", () => {
    const j = toJob(snap("x", { title: "T", status: "open", department: "Sales", employmentType: "Gig" }) as never);
    expect(j).toMatchObject({ slug: "x", title: "T", status: "open", department: "Other", employmentType: "Full-time", code: "" });
    expect(toJob(snap("y", undefined) as never)).toBeNull();
    expect(toJob(snap("z", { status: "open" }) as never)).toBeNull();
  });
  it("show only open roles that haven't closed, in the prototype's order", () => {
    const now = Date.parse("2026-12-05T00:00:00Z");
    const list = visibleJobs(
      [
        { ...job, code: "DES-03", slug: "d" },
        { ...job, code: "ENG-01", slug: "e" },
        { ...job, code: "AI-02", slug: "a" },
        { ...job, status: "draft", slug: "draft" },
        { ...job, slug: "closed", closesAt: "2026-12-01T00:00:00Z" },
        { ...job, slug: "later", code: "ZZ", closesAt: "2027-01-01T00:00:00Z" },
        null,
      ],
      now,
    );
    expect(list.map((j) => j.slug)).toEqual(["e", "a", "d", "later"]);
  });
});

describe("JobPosting JSON-LD", () => {
  it("describes the role for Google Jobs", () => {
    const ld = jobPostingJsonLd(job);
    expect(ld).toMatchObject({
      "@type": "JobPosting",
      title: "Full-Stack Software Developer",
      datePosted: "2026-12-05",
      employmentType: "FULL_TIME",
      url: "https://elifsi.com.np/careers/full-stack-developer",
    });
    expect(ld.description).toContain("What you'll do");
    expect(ld.description).not.toContain("**");
    expect("validThrough" in ld).toBe(false);
  });
  it("can't break out of its script tag", () => {
    expect(jsonLdString({ t: "</script><script>x" })).not.toContain("</script>");
  });
});
