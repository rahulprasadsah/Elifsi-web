import { describe, expect, it } from "vitest";
import { siteConfig } from "@/lib/site-config";

describe("siteConfig", () => {
  it("uses the canonical domain and contact address", () => {
    expect(siteConfig.url).toBe("https://elifsi.com.np");
    expect(siteConfig.email).toBe("contact@elifsi.com.np");
  });
});
