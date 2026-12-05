import { describe, expect, it } from "vitest";
import {
  LIMITS,
  applicationSchema,
  cvContentType,
  cvFileProblem,
  cvPathFor,
  fieldErrors,
  isOwnCvPath,
  limitProblem,
  safeFileName,
} from "@/lib/careers/application";

const valid = {
  fullName: "  Sita   Sharma ",
  phone: "",
  jobSlug: "full-stack-developer",
  roleOfInterest: "Full-Stack Software Developer",
  department: "Engineering",
  portfolioUrl: "",
  message: "I built and shipped a booking system for a clinic in Janakpur.",
  cvPath: "cvs/u1/abcdef12-3456/cv.pdf",
  cvFileName: "cv.pdf",
  turnstileToken: "t",
};

describe("applicationSchema", () => {
  it("accepts a valid application and tidies it", () => {
    const r = applicationSchema.parse(valid);
    expect(r.fullName).toBe("Sita Sharma");
    expect(r.phone).toBeNull();
    expect(r.portfolioUrl).toBeNull();
    expect(r.jobSlug).toBe("full-stack-developer");
  });
  it("treats a blank job as general interest", () => {
    expect(applicationSchema.parse({ ...valid, jobSlug: "" }).jobSlug).toBeNull();
  });
  it("rejects bad fields with readable messages", () => {
    const r = applicationSchema.safeParse({
      ...valid,
      fullName: "S",
      phone: "call me",
      department: "Marketing",
      portfolioUrl: "http://github.com/x",
      message: "hi",
      cvPath: "",
    });
    expect(r.success).toBe(false);
    const f = fieldErrors(r.error!);
    expect(Object.keys(f).sort()).toEqual(["cvPath", "department", "fullName", "message", "phone", "portfolioUrl"]);
    expect(f.portfolioUrl).toMatch(/https:\/\//);
  });
  it("accepts https links and phone formats", () => {
    const r = applicationSchema.parse({ ...valid, phone: "+977 98-1234 5678", portfolioUrl: "https://github.com/sita" });
    expect(r.phone).toBe("+977 98-1234 5678");
    expect(r.portfolioUrl).toBe("https://github.com/sita");
  });
  it("rejects javascript: and bad job slugs", () => {
    expect(applicationSchema.safeParse({ ...valid, portfolioUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...valid, jobSlug: "../admin" }).success).toBe(false);
  });
  it("caps the message at 3,000 characters", () => {
    expect(applicationSchema.safeParse({ ...valid, message: "x".repeat(3001) }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...valid, message: "x".repeat(3000) }).success).toBe(true);
  });
});

describe("CV files", () => {
  it("allows PDF/DOC/DOCX up to 5 MB", () => {
    expect(cvFileProblem({ name: "CV.PDF", size: 1000, type: "application/pdf" })).toBeNull();
    expect(cvFileProblem({ name: "cv.docx", size: 1000, type: "" })).toBeNull();
    expect(cvFileProblem({ name: "cv.png", size: 1000, type: "image/png" })).toMatch(/PDF/);
    expect(cvFileProblem({ name: "cv.pdf", size: 5 * 1024 * 1024 + 1, type: "application/pdf" })).toMatch(/5 MB/);
    expect(cvFileProblem({ name: "cv.pdf", size: 0, type: "application/pdf" })).toMatch(/empty/);
  });
  it("picks the content type from the extension when the browser gives none", () => {
    expect(cvContentType({ name: "a.docx", type: "" })).toBe(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
    expect(cvContentType({ name: "a.pdf", type: "application/pdf" })).toBe("application/pdf");
  });
  it("makes safe file names", () => {
    expect(safeFileName("My CV (final) v2.PDF")).toBe("My-CV-final-v2.pdf");
    expect(safeFileName("../../etc/passwd")).toBe("passwd");
    expect(safeFileName("C:\\Users\\me\\cv.docx")).toBe("cv.docx");
    expect(safeFileName(".pdf")).toBe("pdf");
    expect(safeFileName("...")).toBe("cv");
    expect(safeFileName("सीता.pdf")).toBe("cv.pdf");
  });
  it("only accepts the user's own CV path", () => {
    const p = cvPathFor("u1", "abcdef12-3456", "cv.pdf");
    expect(isOwnCvPath(p, "u1")).toBe(true);
    expect(isOwnCvPath(p, "u2")).toBe(false);
    expect(isOwnCvPath("cvs/u1/abcdef12-3456/x/cv.pdf", "u1")).toBe(false);
    expect(isOwnCvPath("cvs/u1/short/cv.pdf", "u1")).toBe(false);
    expect(isOwnCvPath("cvs/u1/abcdef12-3456/..", "u1")).toBe(false);
    expect(isOwnCvPath("cvs/u10/abcdef12-3456/cv.pdf", "u1")).toBe(false);
  });
});

describe("limitProblem", () => {
  const now = 1_800_000_000_000;
  const hoursAgo = (h: number) => now - h * 3600_000;
  it("allows a first application", () => {
    expect(limitProblem([], "a", now)).toBeNull();
  });
  it("allows one application per job, ever", () => {
    expect(limitProblem([{ jobSlug: "a", createdAtMs: hoursAgo(24 * 90) }], "a", now)).toBe("already-applied");
    expect(limitProblem([{ jobSlug: "a", createdAtMs: hoursAgo(1) }], "b", now)).toBeNull();
  });
  it("allows general-interest applications more than once, within the daily limit", () => {
    expect(limitProblem([{ jobSlug: null, createdAtMs: hoursAgo(1) }], null, now)).toBeNull();
  });
  it(`allows at most ${LIMITS.perDay} in 24 hours`, () => {
    const three = [1, 2, 3].map((h) => ({ jobSlug: null, createdAtMs: hoursAgo(h) }));
    expect(limitProblem(three, null, now)).toBe("daily-limit");
    const oldOne = [...three.slice(0, 2), { jobSlug: null, createdAtMs: hoursAgo(25) }];
    expect(limitProblem(oldOne, null, now)).toBeNull();
  });
});
