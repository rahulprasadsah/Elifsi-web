// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { normalisePrivateKey } = await import("@/lib/firebase/admin");

describe("normalisePrivateKey", () => {
  it("turns literal \\n from an env file into line breaks", () => {
    expect(normalisePrivateKey("-----BEGIN-----\\nabc\\n-----END-----\\n")).toBe("-----BEGIN-----\nabc\n-----END-----\n");
  });
  it("strips surrounding quotes", () => {
    expect(normalisePrivateKey('"a\\nb"')).toBe("a\nb");
    expect(normalisePrivateKey("'a\\nb'")).toBe("a\nb");
  });
  it("leaves real line breaks alone", () => {
    expect(normalisePrivateKey("a\nb")).toBe("a\nb");
  });
});
