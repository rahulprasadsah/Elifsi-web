import { expect, test } from "@playwright/test";
import { E2E_BASE_URL, E2E_JOB } from "./env";

// Search and safety basics (Phase 6).

test("robots.txt closes private paths and lists the sitemap", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  for (const p of ["/admin", "/api/", "/sign-in", "/careers/apply"]) expect(body).toContain(`Disallow: ${p}`);
  expect(body).toContain(`Sitemap: ${E2E_BASE_URL}/sitemap.xml`);
});

test("sitemap lists public pages and open jobs only", async ({ request }) => {
  const body = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/services/web-mobile", "/insights/single-team-ownership", `/careers/${E2E_JOB.slug}`, "/privacy"]) {
    expect(body).toContain(`${E2E_BASE_URL}${p}`);
  }
  for (const p of ["/admin", "/sign-in", "/careers/apply", "e2e-draft"]) expect(body).not.toContain(p);
});

test("pages carry canonical, description, share image and structured data", async ({ page }) => {
  await page.goto(`/careers/${E2E_JOB.slug}`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${E2E_BASE_URL}/careers/${E2E_JOB.slug}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image|unsplash/);
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent || "{}")["@type"]));
  expect(types).toEqual(expect.arrayContaining(["JobPosting", "BreadcrumbList", "Organization", "WebSite"]));
});

test("security headers are sent", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["strict-transport-security"]).toContain("max-age=");
});

test("unknown pages and /admin give the same plain 404", async ({ page }) => {
  for (const path of ["/no-such-page", "/admin", "/admin/jobs"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page).toHaveTitle("Page not found — Elifsi Technologies");
    await expect(page.locator("main h1")).toHaveText("This page doesn’t exist.");
    expect(await page.content()).not.toMatch(/Elifsi Admin|admin-nav/);
  }
});

test("share image and icons are served", async ({ request }) => {
  for (const p of ["/opengraph-image", "/apple-icon", "/icon.svg"]) expect((await request.get(p)).status(), p).toBe(200);
});
