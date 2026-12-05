import { expect, test } from "@playwright/test";
import { E2E_JOB } from "./env";
import { watchErrors } from "./helpers";

// Every public page renders, has one heading, no errors and no sideways
// scroll. Runs on desktop (1440px) and phone (375px).

test.use({ reducedMotion: "reduce" });

const PAGES: [string, RegExp][] = [
  ["/", /Engineering software that scales with you/],
  ["/services", /.+/],
  ["/services/web-mobile", /.+/],
  ["/services/ai-systems", /.+/],
  ["/who-we-build-for", /.+/],
  ["/who-we-build-for/startups", /.+/],
  ["/who-we-build-for/governments", /.+/],
  ["/products/evrry", /.+/],
  ["/process", /.+/],
  ["/insights", /Guides from our engineers/],
  ["/insights/single-team-ownership", /single-team/i],
  ["/careers", /Join our full-stack software engineering team/],
  [`/careers/${E2E_JOB.slug}`, new RegExp(E2E_JOB.title)],
  ["/company", /.+/],
  ["/contact", /Tell us what you are building/],
  ["/privacy", /Privacy Policy/],
  ["/terms", /Terms of Use/],
  ["/sign-in", /Sign in to Elifsi/],
];

for (const [path, heading] of PAGES) {
  test(`renders ${path}`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main h1")).toHaveText(heading);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("footer")).toContainText("Privacy");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "horizontal scroll").toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("careers lists the open seeded role, not the draft", async ({ page }) => {
  await page.goto("/careers");
  await expect(page.locator("#careers-jobs-list")).toContainText(E2E_JOB.title);
  await expect(page.locator("#careers-jobs-list")).not.toContainText("E2E Draft Role");
  expect((await page.goto("/careers/e2e-draft"))?.status()).toBe(404);
});

test("navigation reaches the main sections", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.locator(".menu-btn").click();
    await page.locator("#mobile-drawer").getByRole("link", { name: "Careers" }).click();
  } else {
    await page.locator("nav.nav-desktop").getByRole("link", { name: "Careers" }).click();
  }
  await expect(page).toHaveURL(/\/careers$/);
  await expect(page.locator("main h1")).toContainText("Join our");
});
