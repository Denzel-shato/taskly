import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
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
    const report = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      description: violation.description,
      nodes: violation.nodes.map((node) => ({
        target: node.target,
        html: node.html,
        failureSummary: node.failureSummary,
      })),
    }));

    mkdirSync("artifacts/accessibility-baseline", { recursive: true });
    writeFileSync(
      join("artifacts/accessibility-baseline", "login.json"),
      JSON.stringify(report, null, 2),
    );

    console.log(
      `Axe baseline: ${results.violations.length} violation group(s); ${critical.length} critical. Full node details saved as an artifact.`,
    );
    for (const violation of results.violations) {
      console.log(
        `- ${violation.impact ?? "unrated"}: ${violation.id} — ${violation.help}`,
      );
    }

    // Phase 2 records the unchanged application's accessibility baseline.
    // Set ACCESSIBILITY_ENFORCE=true only after the design phases have fixed
    // the existing serious and critical findings.
    if (process.env.ACCESSIBILITY_ENFORCE === "true") {
      expect(critical).toEqual([]);
    }
  });
});
