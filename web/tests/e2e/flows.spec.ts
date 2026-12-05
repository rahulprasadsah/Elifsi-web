import path from "node:path";
import { expect, test } from "@playwright/test";
import { E2E_ADMIN, E2E_JOB, E2E_USER } from "./env";
import { signIn, waitForTurnstile, watchErrors } from "./helpers";

// The main journeys, against the emulators: sign-in gate, apply with a CV,
// contact form, admin access and admin CRUD. Serial: later steps use earlier data.

test.describe.configure({ mode: "serial" });
test.use({ reducedMotion: "reduce" });

const applyPath = `/careers/apply?job=${E2E_JOB.slug}`;

test("apply needs sign-in and returns to the job afterwards", async ({ page }) => {
  await page.goto(applyPath);
  await expect(page).toHaveURL(/\/sign-in\?redirect=/);
  await expect(page.locator("#redirect-notice")).toContainText(applyPath);
  await page.locator("#auth-email").fill(E2E_USER);
  await page.locator("#auth-password").fill("wrong-password-1");
  await page.locator("#auth-submit-btn").click();
  await expect(page.locator("#auth-error")).toContainText("don’t match an account");
});

test("a signed-in applicant can apply with a CV, once per role", async ({ page }) => {
  const errors = watchErrors(page);
  await signIn(page, E2E_USER, applyPath);
  await expect(page.locator("#careers-apply-root")).toContainText(`Signed in as ${E2E_USER}`);
  await expect(page.locator("#apply-roleOfInterest")).toHaveValue(E2E_JOB.title);

  // Field errors first.
  await page.getByRole("button", { name: /Submit Application/ }).click();
  await expect(page.locator("#apply-fullName-error")).toBeVisible();
  await expect(page.locator("#apply-cvPath-error")).toContainText("Attach your CV");

  await page.locator("#apply-fullName").fill("Test Applicant");
  await page.locator("#apply-phone").fill("+977 9800000000");
  await page.locator("#apply-portfolioUrl").fill("https://github.com/example");
  await page.locator("#apply-message").fill("I build reliable web apps and I enjoy debugging hard problems.");
  await page.locator("#apply-cvPath").setInputFiles(path.join(__dirname, "fixtures", "cv.pdf"));
  await waitForTurnstile(page);
  await page.getByRole("button", { name: /Submit Application/ }).click();
  await expect(page.locator("#apply-success")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#apply-success")).toContainText(E2E_USER);
  expect(errors).toEqual([]);

  // Second application to the same role is refused.
  await page.goto(applyPath);
  await page.locator("#apply-fullName").fill("Test Applicant");
  await page.locator("#apply-message").fill("Trying again for the same role, which should be refused.");
  await page.locator("#apply-cvPath").setInputFiles(path.join(__dirname, "fixtures", "cv.pdf"));
  await waitForTurnstile(page);
  await page.getByRole("button", { name: /Submit Application/ }).click();
  await expect(page.getByRole("alert").filter({ hasText: "already applied" })).toBeVisible({ timeout: 30_000 });
});

test("the contact form saves an Evrry partner enquiry", async ({ page }) => {
  await page.goto("/contact?stage=evrry-partner");
  await expect(page.locator("#track")).toHaveValue("evrry-partner");
  await page.locator("#name").fill("Test Partner");
  await page.locator("#email").fill("partner@e2e.test");
  await page.locator("#company").fill("E2E Kitchen");
  await page.locator("#brief").fill("We run a restaurant and would like to join Evrry as a partner.");
  await waitForTurnstile(page);
  await page.getByRole("button", { name: /Send Inquiry/ }).click();
  await expect(page.locator("#form-note")).toBeVisible({ timeout: 30_000 });
});

test("a signed-in non-admin still gets a plain 404 at /admin", async ({ page }) => {
  await signIn(page, E2E_USER, "/careers");
  const res = await page.goto("/admin");
  expect(res?.status()).toBe(404);
  await expect(page.locator("main h1")).toHaveText("This page doesn’t exist.");
});

test("an admin reviews the application and the enquiry", async ({ page }) => {
  await signIn(page, E2E_ADMIN, "/admin");
  await expect(page.locator(".admin-kpi-card").first()).toContainText("1");

  await page.goto("/admin/applications");
  await page.getByRole("link", { name: "Test Applicant" }).click();
  await expect(page.locator(".admin-dl")).toContainText(E2E_USER);
  await expect(page.locator(".admin-dl")).toContainText("cv.pdf");
  await page.locator("#app-status").selectOption("reviewing");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Status: Reviewing." })).toBeVisible();
  await expect(page.locator(".admin-panel ol")).toContainText(E2E_ADMIN);

  await page.goto("/admin/inquiries");
  await page.getByRole("link", { name: "Test Partner" }).click();
  await expect(page.locator(".admin-dl")).toContainText("E2E Kitchen");
  await expect(page.getByRole("link", { name: "Reply by email" })).toHaveAttribute("href", /^mailto:partner@e2e\.test\?subject=/);
});

test("an admin creates, publishes and deletes a job", async ({ page }) => {
  await signIn(page, E2E_ADMIN, "/admin/jobs/new");
  await page.locator("#job-title").fill("E2E Created Role");
  await expect(page.locator("#job-slug")).toHaveValue("e2e-created-role");
  await page.locator("#job-summary").fill("A role created by the end-to-end tests.");
  await page.locator("#job-status").selectOption("open");
  await page.getByRole("button", { name: "Create job" }).click();
  await page.waitForURL(/\/admin\/jobs\/e2e-created-role\?saved=1/);

  await page.goto("/careers");
  await expect(page.locator("#careers-jobs-list")).toContainText("E2E Created Role");

  await page.goto("/admin/jobs/e2e-created-role");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete job" }).click();
  await page.waitForURL(/\/admin\/jobs\?deleted=1/);
  await page.goto("/careers");
  await expect(page.locator("#careers-jobs-list")).not.toContainText("E2E Created Role");
});
