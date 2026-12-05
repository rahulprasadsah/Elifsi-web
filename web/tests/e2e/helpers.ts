import { expect, type Page } from "@playwright/test";
import { E2E_PASSWORD } from "./env";

/** Collect console errors and uncaught exceptions while a test runs. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  return errors;
}

/** Sign in through the real form (Auth emulator) and wait to land on `redirect`. */
export async function signIn(page: Page, email: string, redirect: string) {
  await page.goto(`/sign-in?redirect=${encodeURIComponent(redirect)}`);
  await page.locator("#auth-email").fill(email);
  await page.locator("#auth-password").fill(E2E_PASSWORD);
  await page.locator("#auth-submit-btn").click();
  await page.waitForURL((u) => u.pathname + u.search === redirect, { timeout: 30_000 });
}

/** Wait until the Turnstile widget (test keys) has produced its token. */
export async function waitForTurnstile(page: Page) {
  await expect(page.locator('input[name="cf-turnstile-response"]')).not.toHaveValue("", { timeout: 20_000 });
}
