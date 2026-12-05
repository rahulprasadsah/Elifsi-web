import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/redirect";

describe("safeRedirectPath", () => {
  it("keeps same-site paths", () => {
    expect(safeRedirectPath("/careers/apply?job=x")).toBe("/careers/apply?job=x");
  });
  it("falls back for missing, absolute or protocol-relative targets", () => {
    for (const bad of [undefined, null, "", "https://evil.example", "//evil.example", "careers", "javascript:alert(1)"]) {
      expect(safeRedirectPath(bad)).toBe("/");
    }
  });
  it("falls back for backslash and control-character tricks", () => {
    expect(safeRedirectPath("/\\evil.example")).toBe("/");
    expect(safeRedirectPath("/\tevil")).toBe("/");
  });
  it("uses the given fallback", () => {
    expect(safeRedirectPath("//x", "/careers")).toBe("/careers");
  });
});
