import { describe, expect, it, vi } from "vitest";
import { resolveSiteUrl, siteConfig } from "@/lib/site-config";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn }));
vi.mock("@/lib/firebase/admin", () => ({ isAdminConfigured: () => false, adminDb: vi.fn() }));
const { default: sitemap } = await import("@/app/sitemap");

describe("siteConfig", () => {
  it("uses the canonical domain and contact address", () => {
    expect(siteConfig.url).toBe("https://elifsi.com.np");
    expect(siteConfig.email).toBe("contact@elifsi.com.np");
  });

  it("ignores localhost and empty URLs in Vercel production", () => {
    expect(resolveSiteUrl({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(
      "https://elifsi.com.np",
    );
    expect(resolveSiteUrl({ NEXT_PUBLIC_VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3100" })).toBe(
      "https://elifsi.com.np",
    );
    expect(resolveSiteUrl({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "" })).toBe("https://elifsi.com.np");
    expect(resolveSiteUrl({ VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://elifsi.com.np/" })).toBe(
      "https://elifsi.com.np",
    );
  });

  it("supports preview and local URLs outside production", () => {
    expect(resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_URL: "elifsi-web-abc.vercel.app", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(
      "https://elifsi-web-abc.vercel.app",
    );
    expect(resolveSiteUrl({ VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL: "https://preview.elifsi.com.np/" })).toBe(
      "https://preview.elifsi.com.np",
    );
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe("http://localhost:3000");
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3100/" })).toBe("http://127.0.0.1:3100");
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "" })).toBe("https://elifsi.com.np");
  });

  it("builds sitemap entries on https://elifsi.com.np", async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(20);
    for (const entry of entries) {
      expect(entry.url.startsWith("https://elifsi.com.np/")).toBe(true);
    }
  });
});
