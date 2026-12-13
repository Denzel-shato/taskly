import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Taskly public and authentication baseline", () => {
  test("login page renders the sign-in form", async ({ page }) => {
    await page.goto("/auth/login");

    await expect(
      page.getByRole("heading", { name: /welcome back to taskly/i }),
    ).toBeVisible();
    await expect(page.getByPlaceholder("you@company.com")).toBeVisible();
    await expect(page.getByPlaceholder("Enter your password")).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("sign-up starts with the account-type choice", async ({ page }) => {
    await page.goto("/auth/signup");

    await expect(
      page.getByRole("heading", { name: /how will you use taskly/i }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  });

  test("signed-out visitors are redirected away from the dashboard", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });
  });

  test("signed-out visitors are redirected away from email verification", async ({
    page,
  }) => {
    await page.goto("/auth/verify-email");
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });
  });

  test("login accessibility scan records the current baseline", async ({
    page,
  }) => {
    await page.goto("/auth/login");

    const results = await new AxeBuilder({ page }).analyze();
    const critical = results.violations.filter(
      (violation) => violation.impact === "critical",
    );

    console.log(
      `Axe baseline: ${results.violations.length} violation group(s); ${critical.length} critical.`,
    );
    for (const violation of results.violations) {
      console.log(
        `- ${violation.impact ?? "unrated"}: ${violation.id} — ${violation.help}`,
      );
    }

    // Serious contrast/label findings are recorded for the design phases to
    // fix. Critical findings block the baseline immediately.
    expect(critical).toEqual([]);
  });
});
